import type { BookChapter, BookTopic, LessonNote } from '../types';

export type FlashcardKind = 'term' | 'formula' | 'concept';

export interface FlashcardItem {
  id: string;
  term: string;
  definition: string;
  example?: string;
  topicId: string;
  topicTitle: string;
  kind: FlashcardKind;
}

export type FlashcardRating = 'known' | 'review';

function normalizeTermKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildContextDefinition(topic: BookTopic, term: string): string {
  const sentences = `${topic.summary || ''} ${topic.excerpt || ''}`
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 16);

  const lowerTerm = term.toLowerCase();
  const matchedSentence = sentences.find((s) => s.toLowerCase().includes(lowerTerm));
  if (matchedSentence) {
    return matchedSentence.slice(0, 340);
  }
  if (topic.summary?.trim()) {
    return `${topic.title}: ${topic.summary.trim()}`.slice(0, 340);
  }
  if (topic.excerpt?.trim()) {
    return topic.excerpt.trim().slice(0, 340);
  }
  return topic.title;
}

function parseFormulaCard(formula: string): { term: string; definition: string } {
  const raw = formula.trim();
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 1 && colonIdx < raw.length - 2) {
    return {
      term: raw.slice(0, colonIdx).trim(),
      definition: raw.slice(colonIdx + 1).trim(),
    };
  }
  const eqIdx = raw.indexOf('=');
  if (eqIdx > 0 && eqIdx < raw.length - 1) {
    return {
      term: raw.slice(0, eqIdx).trim(),
      definition: raw,
    };
  }
  return {
    term: raw,
    definition: raw,
  };
}

/**
 * Finds the chapter containing `activeTopicId`, defaulting to the first chapter.
 */
export function findChapterForTopic(
  chapters: BookChapter[],
  activeTopicId?: string | null
): BookChapter | null {
  if (!Array.isArray(chapters) || chapters.length === 0) return null;
  if (activeTopicId) {
    const matched = chapters.find((ch) =>
      (ch.topics || []).some((tp) => tp.topicId === activeTopicId)
    );
    if (matched) return matched;
  }
  return chapters[0] || null;
}

/**
 * Extracts an immediate, textbook-grounded flashcard deck from all topics in a chapter
 * plus any saved student notes for those topics.
 */
export function extractChapterFlashcards(
  chapter: BookChapter | null,
  notes: LessonNote[] = []
): FlashcardItem[] {
  if (!chapter || !Array.isArray(chapter.topics) || chapter.topics.length === 0) {
    return [];
  }

  const cards: FlashcardItem[] = [];
  const seenTerms = new Set<string>();
  const chapterTopicIds = new Set(chapter.topics.map((tp) => tp.topicId));

  const pushCard = (item: FlashcardItem) => {
    const cleanTerm = item.term.trim();
    const cleanDef = item.definition.trim();
    if (!cleanTerm || !cleanDef) return;
    const key = normalizeTermKey(cleanTerm);
    if (seenTerms.has(key)) return;
    seenTerms.add(key);
    cards.push({
      ...item,
      term: cleanTerm.slice(0, 160),
      definition: cleanDef.slice(0, 480),
      example: item.example?.trim() ? item.example.trim().slice(0, 260) : undefined,
    });
  };

  // 1. Saved note definitions (highest specificity if available)
  for (const note of notes) {
    if (!chapterTopicIds.has(note.topicId)) continue;
    for (let i = 0; i < (note.definitions || []).length; i += 1) {
      const def = note.definitions[i]?.trim();
      if (!def) continue;
      const splitIdx = def.search(/[:—–-]\s/);
      if (splitIdx > 1 && splitIdx < 70) {
        pushCard({
          id: `note_def_${note.noteId}_${i}`,
          term: def.slice(0, splitIdx).trim(),
          definition: def.slice(splitIdx + 1).replace(/^[:—–\s-]+/, '').trim(),
          topicId: note.topicId,
          topicTitle: note.topicTitle,
          kind: 'term',
        });
      } else if (note.keyConcepts?.[i]) {
        pushCard({
          id: `note_concept_${note.noteId}_${i}`,
          term: note.keyConcepts[i],
          definition: def,
          topicId: note.topicId,
          topicTitle: note.topicTitle,
          kind: 'concept',
        });
      }
    }
  }

  // 2. Key terms, formulas, and core concepts across every topic in the chapter
  for (const topic of chapter.topics) {
    const firstExample = topic.examples?.[0]?.trim();

    for (let i = 0; i < (topic.keyTerms || []).length; i += 1) {
      const term = topic.keyTerms[i]?.trim();
      if (!term) continue;
      pushCard({
        id: `term_${topic.topicId}_${i}`,
        term,
        definition: buildContextDefinition(topic, term),
        example: topic.formulas?.[0] || firstExample,
        topicId: topic.topicId,
        topicTitle: topic.title,
        kind: 'term',
      });
    }

    for (let i = 0; i < (topic.formulas || []).length; i += 1) {
      const formula = topic.formulas[i]?.trim();
      if (!formula) continue;
      const parsed = parseFormulaCard(formula);
      pushCard({
        id: `formula_${topic.topicId}_${i}`,
        term: parsed.term,
        definition:
          parsed.definition === parsed.term
            ? `${topic.title}: ${formula}`
            : parsed.definition,
        example: firstExample,
        topicId: topic.topicId,
        topicTitle: topic.title,
        kind: 'formula',
      });
    }

    // Ensure every topic always contributes at least its core topic summary card
    const hasTopicCard = cards.some((c) => c.topicId === topic.topicId);
    if (!hasTopicCard && (topic.summary?.trim() || topic.excerpt?.trim())) {
      pushCard({
        id: `topic_${topic.topicId}`,
        term: topic.title,
        definition: (topic.summary || topic.excerpt).trim(),
        example: firstExample,
        topicId: topic.topicId,
        topicTitle: topic.title,
        kind: 'concept',
      });
    }
  }

  return cards.slice(0, 40);
}

/**
 * Merges Gemini-generated flashcard definitions with any deterministic chapter cards
 * without duplicating terms.
 */
export function mergeAiFlashcards(
  aiCards: Array<{
    term: string;
    definition: string;
    example?: string;
    topicTitle?: string;
    kind?: FlashcardKind;
  }>,
  fallbackCards: FlashcardItem[],
  chapter: BookChapter | null
): FlashcardItem[] {
  const defaultTopic = chapter?.topics?.[0];
  const merged: FlashcardItem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < aiCards.length; i += 1) {
    const raw = aiCards[i];
    const term = String(raw.term || '').trim();
    const definition = String(raw.definition || '').trim();
    if (!term || !definition) continue;
    const key = normalizeTermKey(term);
    if (seen.has(key)) continue;
    seen.add(key);

    const matchedTopic =
      chapter?.topics.find(
        (tp) =>
          tp.title.toLowerCase() === String(raw.topicTitle || '').trim().toLowerCase()
      ) || defaultTopic;

    merged.push({
      id: `ai_fc_${i}_${key.slice(0, 16).replace(/[^a-z0-9]/g, '')}`,
      term: term.slice(0, 160),
      definition: definition.slice(0, 480),
      example: raw.example ? String(raw.example).trim().slice(0, 260) : undefined,
      topicId: matchedTopic?.topicId || 'chapter',
      topicTitle: matchedTopic?.title || raw.topicTitle || chapter?.title || '',
      kind:
        raw.kind === 'formula' || raw.kind === 'concept' || raw.kind === 'term'
          ? raw.kind
          : 'term',
    });
  }

  for (const fb of fallbackCards) {
    const key = normalizeTermKey(fb.term);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(fb);
    }
  }

  return merged.slice(0, 40);
}

export function shuffleFlashcards(items: FlashcardItem[]): FlashcardItem[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
