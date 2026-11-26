import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProgressAnalytics, parseActivityDate } from './progressCharts';
import type { BookRecord, LessonSession } from '../types';

function makeBook(bookId: string, ownerId: string, topicIds: string[]): BookRecord {
  return {
    bookId,
    ownerId,
    title: `Textbook ${bookId}`,
    author: 'Author',
    language: 'English',
    inferredLevel: 'school',
    fileName: `${bookId}.pdf`,
    mimeType: 'application/pdf',
    fileSize: 1024,
    storagePath: '',
    downloadUrl: '',
    processingStatus: 'ready',
    extractedText: 'Sample text',
    summary: 'Summary',
    pageCount: 10,
    chapters: [
      {
        chapterId: 'ch1',
        title: 'Chapter 1',
        topics: topicIds.map((topicId) => ({
          topicId,
          title: `Topic ${topicId}`,
          summary: 'Summary',
          excerpt: 'Excerpt',
          keyTerms: [],
          formulas: [],
          examples: [],
        })),
      },
    ],
  };
}

function makeLesson(overrides: Partial<LessonSession>): LessonSession {
  return {
    lessonId: 'l1',
    ownerId: 'u1',
    bookId: 'b1',
    topicId: 't1',
    topicTitle: 'Topic 1',
    inferredLevel: 'school',
    language: 'en',
    masteryScore: 50,
    pillars: { concept: 50, examples: 50, independent: 50, application: 50 },
    unlockedNext: false,
    weakSkills: [],
    mistakeCount: 0,
    avoidanceCount: 0,
    personaState: 'early_patient',
    messages: [],
    ...overrides,
  };
}

test('parseActivityDate supports ISO strings, Dates, numbers, and Firestore-style timestamps', () => {
  const iso = parseActivityDate('2026-11-20T12:00:00.000Z');
  assert.ok(iso instanceof Date);
  assert.equal(iso?.getUTCFullYear(), 2026);

  const fsSeconds = parseActivityDate({ seconds: 1795176000 });
  assert.ok(fsSeconds instanceof Date);

  const fsToDate = parseActivityDate({ toDate: () => new Date('2026-11-22T09:00:00Z') });
  assert.equal(fsToDate?.getUTCDate(), 22);

  assert.equal(parseActivityDate('invalid-date'), null);
  assert.equal(parseActivityDate(null), null);
});

test('buildProgressAnalytics tracks mastery progression, frequency, and topic completion rates', () => {
  const now = new Date('2026-11-25T15:00:00');
  const books: BookRecord[] = [
    makeBook('b1', 'u1', ['t1', 't2', 't3', 't4']),
    makeBook('catalog_1', 'school_catalog', ['cat_t1', 'cat_t2']),
  ];
  const lessons: LessonSession[] = [
    makeLesson({
      lessonId: 'l1',
      bookId: 'b1',
      topicId: 't1',
      masteryScore: 96,
      unlockedNext: true,
      updatedAt: '2026-11-23T14:00:00',
      messages: [
        { id: 'm1', role: 'student', text: 'Answer 1', timestamp: '2026-11-22T10:00:00' },
        { id: 'm2', role: 'student', text: 'Answer 2', timestamp: '2026-11-23T14:00:00' },
      ],
    }),
    makeLesson({
      lessonId: 'l2',
      bookId: 'b1',
      topicId: 't2',
      masteryScore: 64,
      unlockedNext: false,
      updatedAt: '2026-11-25T11:00:00',
      messages: [
        { id: 'm3', role: 'student', text: 'Answer 3', timestamp: '2026-11-25T11:00:00' },
      ],
    }),
  ];

  const analytics = buildProgressAnalytics({
    lessons,
    books,
    days: 7,
    language: 'en',
    now,
  });

  assert.equal(analytics.hasActivity, true);
  assert.equal(analytics.masterySeries.length, 7);
  assert.equal(analytics.frequencySeries.length, 7);
  assert.equal(analytics.summary.averageMastery, 80);
  assert.equal(analytics.summary.totalSessions, 2);
  assert.equal(analytics.summary.totalInteractions, 3);
  assert.equal(analytics.summary.masteredTopics, 1);
  assert.equal(analytics.summary.inProgressTopics, 1);
  // Untouched school_catalog book should not dilute topic completion totals
  assert.equal(analytics.summary.totalTopics, 4);
  assert.equal(analytics.summary.topicCompletionRate, 25);

  const nov23 = analytics.frequencySeries.find((p) => p.dateKey === '2026-11-23');
  assert.equal(nov23?.lessons, 1);
  assert.equal(nov23?.masteredCount, 1);

  const nov25 = analytics.masterySeries.find((p) => p.dateKey === '2026-11-25');
  assert.equal(nov25?.dailyMastery, 64);
});

test('buildProgressAnalytics handles empty lessons cleanly without NaN', () => {
  const analytics = buildProgressAnalytics({
    lessons: [],
    books: [makeBook('b1', 'u1', ['t1', 't2'])],
    days: 14,
    language: 'uz-latn',
    now: new Date('2026-11-25T12:00:00'),
  });

  assert.equal(analytics.hasActivity, false);
  assert.equal(analytics.summary.averageMastery, 0);
  assert.equal(analytics.summary.topicCompletionRate, 0);
  assert.equal(analytics.summary.totalTopics, 2);
  assert.equal(analytics.masterySeries.length, 14);
  assert.equal(analytics.topicBreakdown.find((s) => s.key === 'notStarted')?.count, 2);
});
