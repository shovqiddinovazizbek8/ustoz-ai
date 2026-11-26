import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPeerComparisonData,
  canonicalCatalogKey,
  summarizeUserBookProgress,
} from './peerComparison';
import type { BookRecord, LessonSession } from '../types';

function makeLesson(overrides: Partial<LessonSession>): LessonSession {
  return {
    lessonId: 'l1',
    ownerId: 'u1',
    bookId: 'school_g7_algebra',
    topicId: 't1',
    topicTitle: 'Linear equations',
    inferredLevel: 'school',
    language: 'uz-latn',
    masteryScore: 80,
    pillars: { concept: 80, examples: 80, independent: 80, application: 80 },
    unlockedNext: false,
    weakSkills: [],
    mistakeCount: 0,
    avoidanceCount: 0,
    personaState: 'early_patient',
    messages: [{ id: 'm1', role: 'student', text: 'x=2', timestamp: '2026-11-25T10:00:00Z' }],
    ...overrides,
  };
}

const SAMPLE_BOOKS: BookRecord[] = [
  {
    bookId: 'u1234567_school_g7_algebra',
    ownerId: 'u1234567',
    title: 'Algebra (7-sinf)',
    author: 'MMTV',
    language: 'uz-latn',
    inferredLevel: 'school',
    fileName: 'alg7.pdf',
    mimeType: 'application/pdf',
    fileSize: 1000,
    storagePath: '',
    downloadUrl: '',
    processingStatus: 'ready',
    extractedText: 'text',
    summary: 'summary',
    pageCount: 160,
    chapters: [],
  },
];

test('canonicalCatalogKey normalizes scoped school IDs and shared titles', () => {
  assert.equal(
    canonicalCatalogKey('u1234567_school_g7_algebra', 'Algebra (7-sinf)'),
    'school_g7_algebra'
  );
  assert.equal(canonicalCatalogKey('school_g9_fizika'), 'school_g9_fizika');
  assert.equal(
    canonicalCatalogKey('book_u123_1700000', 'Calculus Volume 1'),
    'shared_calculus_volume_1'
  );
});

test('summarizeUserBookProgress averages topic mastery per book', () => {
  const summaries = summarizeUserBookProgress(
    [
      makeLesson({ bookId: 'u1234567_school_g7_algebra', topicId: 't1', masteryScore: 96 }),
      makeLesson({ bookId: 'u1234567_school_g7_algebra', topicId: 't2', masteryScore: 74 }),
      makeLesson({ bookId: 'school_g7_geometriya', topicId: 't3', masteryScore: 0, messages: [] }),
    ],
    SAMPLE_BOOKS
  );

  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].catalogKey, 'school_g7_algebra');
  assert.equal(summaries[0].userAvgMastery, 85);
  assert.equal(summaries[0].topicsStudied, 2);
  assert.equal(summaries[0].topicsMastered, 1);
});

test('buildPeerComparisonData excludes self and computes ahead/behind standing accurately', () => {
  const userSummaries = summarizeUserBookProgress(
    [makeLesson({ bookId: 'u1234567_school_g7_algebra', topicId: 't1', masteryScore: 88 })],
    SAMPLE_BOOKS
  );

  const comparison = buildPeerComparisonData({
    userSummaries,
    currentUid: 'user_me',
    peerRecords: [
      {
        entryId: 'user_me_school_g7_algebra',
        ownerId: 'user_me',
        catalogKey: 'school_g7_algebra',
        bookTitle: 'Algebra (7-sinf)',
        avgMastery: 88,
        topicsStudied: 1,
        topicsMastered: 0,
      },
      {
        entryId: 'peer1_school_g7_algebra',
        ownerId: 'peer1',
        catalogKey: 'school_g7_algebra',
        bookTitle: 'Algebra (7-sinf)',
        avgMastery: 70,
        topicsStudied: 2,
        topicsMastered: 1,
      },
      {
        entryId: 'peer2_school_g7_algebra',
        ownerId: 'peer2',
        catalogKey: 'school_g7_algebra',
        bookTitle: 'Algebra (7-sinf)',
        avgMastery: 80,
        topicsStudied: 3,
        topicsMastered: 1,
      },
    ],
  });

  assert.equal(comparison.comparedBooksCount, 1);
  assert.equal(comparison.rows[0].peerStudentCount, 2);
  assert.equal(comparison.rows[0].peerAvgMastery, 75);
  assert.equal(comparison.rows[0].deltaFromPeer, 13);
  assert.equal(comparison.rows[0].standing, 'ahead');
});
