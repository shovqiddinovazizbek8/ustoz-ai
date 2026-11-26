import type { BookRecord } from '../types';

export interface MatchedBookTopic {
  topicId: string;
  title: string;
  chapterTitle: string;
}

export interface BookSearchResult {
  book: BookRecord;
  score: number;
  matchedTopics: MatchedBookTopic[];
}

const CYRILLIC_TO_LATIN_MAP: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'j',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'x',
  ц: 's',
  ч: 'ch',
  ш: 'sh',
  щ: 'sh',
  ъ: '',
  ы: 'i',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
  ў: 'o',
  қ: 'q',
  ғ: 'g',
  ҳ: 'h',
};

/**
 * Normalizes Latin, Uzbek Cyrillic, Russian Cyrillic, apostrophe variants, and punctuation
 * so queries like "ўзбек тили", "o'zbek tili", and "ozbek tili" all match seamlessly.
 */
export function normalizeSearchText(raw: string): string {
  const lower = (raw || '').toLowerCase();
  let translit = '';
  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    translit += CYRILLIC_TO_LATIN_MAP[ch] ?? ch;
  }
  return translit
    .replace(/[\u02bb\u02bc\u2018\u2019'`ʻʼ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function searchBooks(params: {
  books: BookRecord[];
  query: string;
  gradeFilter: number | 'all' | 'personal';
  subjectFilter: string;
  getGrade: (bookId: string) => number | null;
  getSubject: (bookId: string) => string | null;
  isPersonal: (book: BookRecord) => boolean;
}): BookSearchResult[] {
  const {
    books,
    query,
    gradeFilter,
    subjectFilter,
    getGrade,
    getSubject,
    isPersonal,
  } = params;

  const filtered = books.filter((b) => {
    if (gradeFilter === 'personal') {
      if (!isPersonal(b)) return false;
    } else if (gradeFilter !== 'all') {
      if (getGrade(b.bookId) !== gradeFilter) return false;
    }
    if (gradeFilter !== 'personal' && subjectFilter !== 'all') {
      if (getSubject(b.bookId) !== subjectFilter) return false;
    }
    return true;
  });

  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return filtered.map((book) => ({ book, score: 0, matchedTopics: [] }));
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const results: BookSearchResult[] = [];

  for (const book of filtered) {
    const titleNorm = normalizeSearchText(book.title);
    const authorNorm = normalizeSearchText(book.author || '');
    const summaryNorm = normalizeSearchText(book.summary || '');
    const langNorm = normalizeSearchText(book.language || '');
    const levelNorm = normalizeSearchText(book.inferredLevel || '');
    const grade = getGrade(book.bookId);
    const subject = getSubject(book.bookId);
    const gradeNorm = grade ? `${grade} sinf grade ${grade}` : '';
    const subjectNorm = normalizeSearchText(subject || '');

    const topicIndex = (book.chapters || []).flatMap((ch) => {
      const chapterNorm = normalizeSearchText(ch.title);
      return (ch.topics || []).map((tp) => {
        const tpNorm = normalizeSearchText(
          [
            ch.title,
            tp.title,
            tp.summary,
            ...(tp.keyTerms || []),
            ...(tp.formulas || []),
          ].join(' ')
        );
        return {
          topicId: tp.topicId,
          title: tp.title,
          chapterTitle: ch.title,
          chapterNorm,
          tpNorm,
        };
      });
    });

    const fullCorpus = [
      titleNorm,
      authorNorm,
      summaryNorm,
      langNorm,
      levelNorm,
      gradeNorm,
      subjectNorm,
      ...topicIndex.map((t) => t.tpNorm),
      normalizeSearchText((book.extractedText || '').slice(0, 6000)),
    ].join(' ');

    const allTokensMatch = tokens.every((tok) => fullCorpus.includes(tok));
    if (!allTokensMatch) continue;

    let score = 10;
    if (titleNorm === normalizedQuery) score += 120;
    else if (titleNorm.startsWith(normalizedQuery)) score += 80;
    else if (titleNorm.includes(normalizedQuery)) score += 60;

    for (const tok of tokens) {
      if (titleNorm.includes(tok)) score += 28;
      if (subjectNorm.includes(tok) || gradeNorm.includes(tok)) score += 22;
      if (authorNorm.includes(tok)) score += 18;
      if (summaryNorm.includes(tok)) score += 10;
    }

    const matchedTopics: MatchedBookTopic[] = [];
    for (const item of topicIndex) {
      const topicHit = tokens.every((tok) => item.tpNorm.includes(tok));
      if (topicHit) {
        score += 18;
        if (matchedTopics.length < 4) {
          matchedTopics.push({
            topicId: item.topicId,
            title: item.title,
            chapterTitle: item.chapterTitle,
          });
        }
      }
    }

    results.push({ book, score, matchedTopics });
  }

  results.sort((a, b) => b.score - a.score || a.book.title.localeCompare(b.book.title));
  return results;
}
