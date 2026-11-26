import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractChapterFlashcards,
  findChapterForTopic,
  mergeAiFlashcards,
  shuffleFlashcards,
} from './flashcards';
import type { BookChapter, LessonNote } from '../types';

const SAMPLE_CHAPTERS: BookChapter[] = [
  {
    chapterId: 'ch_1',
    title: '1-bob. Kvadrat tenglamalar',
    topics: [
      {
        topicId: 't_1',
        title: 'Kvadrat tenglama ta’rifi',
        summary: 'ax² + bx + c = 0 ko‘rinishidagi tenglama kvadrat tenglama deyiladi.',
        excerpt: 'Kvadrat tenglamada a ≠ 0 sharti bajarilishi shart.',
        keyTerms: ['Kvadrat tenglama', 'Koeffitsiyent'],
        formulas: ['ax² + bx + c = 0'],
        examples: ['2x² - 4x + 1 = 0'],
      },
      {
        topicId: 't_2',
        title: 'Diskriminant',
        summary: 'Diskriminant ildizlar sonini aniqlaydi.',
        excerpt: 'Diskriminant D = b² - 4ac formula bilan hisoblanadi.',
        keyTerms: ['Diskriminant'],
        formulas: ['D = b² - 4ac'],
        examples: ['x² - 5x + 6 = 0 => D = 1'],
      },
    ],
  },
  {
    chapterId: 'ch_2',
    title: '2-bob. Funksiyalar',
    topics: [
      {
        topicId: 't_3',
        title: 'Chiziqli funksiya',
        summary: 'y = kx + b funksiya grafigi to‘g‘ri chiziqdir.',
        excerpt: 'k burchak koeffitsiyenti deyiladi.',
        keyTerms: ['Chiziqli funksiya'],
        formulas: ['y = kx + b'],
        examples: ['y = 2x + 3'],
      },
    ],
  },
];

test('findChapterForTopic returns chapter matching active topicId', () => {
  const ch2 = findChapterForTopic(SAMPLE_CHAPTERS, 't_3');
  assert.equal(ch2?.chapterId, 'ch_2');

  const fallback = findChapterForTopic(SAMPLE_CHAPTERS, 'missing');
  assert.equal(fallback?.chapterId, 'ch_1');
});

test('extractChapterFlashcards pulls terms, formulas, and saved notes without duplicates', () => {
  const notes: LessonNote[] = [
    {
      noteId: 'n1',
      ownerId: 'u1',
      bookId: 'b1',
      bookTitle: 'Algebra',
      topicId: 't_2',
      topicTitle: 'Diskriminant',
      language: 'uz-latn',
      keyConcepts: ['Diskriminant'],
      definitions: ['Diskriminant: Kvadrat tenglama ildizlari sonini belgilovchi ifoda.'],
      formulas: [],
      examples: [],
      commonMistakes: [],
      recap: '',
      masteryAtSave: 85,
    },
  ];

  const cards = extractChapterFlashcards(SAMPLE_CHAPTERS[0], notes);
  assert.ok(cards.length >= 4);

  const diskriminantCard = cards.find((c) => c.term === 'Diskriminant');
  assert.ok(diskriminantCard);
  assert.equal(
    diskriminantCard.definition,
    'Kvadrat tenglama ildizlari sonini belgilovchi ifoda.'
  );
  // Ensure Diskriminant was deduplicated across notes and topic keyTerms
  assert.equal(cards.filter((c) => c.term.toLowerCase() === 'diskriminant').length, 1);

  assert.ok(cards.some((c) => c.kind === 'formula' && c.term === 'D'));
});

test('mergeAiFlashcards preserves AI definitions and appends unseen fallback cards', () => {
  const fallback = extractChapterFlashcards(SAMPLE_CHAPTERS[0]);
  const merged = mergeAiFlashcards(
    [
      {
        term: 'Kvadrat tenglama',
        definition: 'Ikkinchi darajali algebraik tenglama: ax² + bx + c = 0 (a ≠ 0).',
        topicTitle: 'Kvadrat tenglama ta’rifi',
        kind: 'term',
      },
    ],
    fallback,
    SAMPLE_CHAPTERS[0]
  );

  assert.equal(merged[0].term, 'Kvadrat tenglama');
  assert.ok(merged[0].definition.includes('Ikkinchi darajali'));
  assert.equal(
    merged.filter((c) => c.term.toLowerCase() === 'kvadrat tenglama').length,
    1
  );
  assert.ok(merged.some((c) => c.term === 'Diskriminant'));
});

test('shuffleFlashcards keeps exact same set of card IDs', () => {
  const cards = extractChapterFlashcards(SAMPLE_CHAPTERS[0]);
  const shuffled = shuffleFlashcards(cards);
  assert.equal(shuffled.length, cards.length);
  assert.deepEqual(
    shuffled.map((c) => c.id).sort(),
    cards.map((c) => c.id).sort()
  );
});
