import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonalizedStudyReminder,
  isReminderDueNow,
  sanitizeReminderTime,
} from './studyReminders.ts';
import type { BookRecord, LessonSession } from '../types.ts';

const SAMPLE_BOOKS: BookRecord[] = [
  {
    bookId: 'book_alg',
    ownerId: 'u1',
    title: 'Algebra 9',
    author: 'Mirzayev',
    language: 'uz-latn',
    inferredLevel: 'school',
    fileName: 'algebra9.pdf',
    mimeType: 'application/pdf',
    fileSize: 1024,
    storagePath: '',
    downloadUrl: '',
    processingStatus: 'ready',
    extractedText: '',
    summary: '',
    pageCount: 120,
    chapters: [
      {
        chapterId: 'ch1',
        title: 'Quadratic Equations',
        topics: [
          {
            topicId: 't_discriminant',
            title: 'Discriminant Formula',
            summary: 'Roots of quadratic equations',
            excerpt: 'D = b^2 - 4ac',
            keyTerms: ['Discriminant'],
            formulas: ['D = b^2 - 4ac'],
            examples: ['x^2 - 5x + 6 = 0'],
          },
        ],
      },
    ],
  },
];

function daysAgoIso(now: Date, days: number): string {
  return new Date(now.getTime() - days * 86400000).toISOString();
}

test('sanitizeReminderTime normalizes valid HH:MM and falls back safely', () => {
  assert.equal(sanitizeReminderTime('07:30'), '07:30');
  assert.equal(sanitizeReminderTime('23:59'), '23:59');
  assert.equal(sanitizeReminderTime('25:99'), '19:00');
  assert.equal(sanitizeReminderTime('not-a-time'), '19:00');
});

test('buildPersonalizedStudyReminder highlights overdue SRS topic and remaining minutes', () => {
  const now = new Date('2026-11-26T18:00:00Z');
  const lessons: LessonSession[] = [
    {
      lessonId: 'l1',
      ownerId: 'u1',
      bookId: 'book_alg',
      topicId: 't_discriminant',
      topicTitle: 'Discriminant Formula',
      inferredLevel: 'school',
      language: 'en',
      masteryScore: 68,
      pillars: { concept: 70, examples: 68, independent: 65, application: 69 },
      unlockedNext: false,
      weakSkills: ['sign errors'],
      mistakeCount: 2,
      avoidanceCount: 0,
      personaState: 'focused_diagnostic',
      messages: [
        {
          id: 'm1',
          role: 'student',
          text: 'D = b^2 - 4ac',
          timestamp: daysAgoIso(now, 4),
        },
      ],
      updatedAt: daysAgoIso(now, 4),
    },
  ];

  const reminder = buildPersonalizedStudyReminder({
    goal: { type: 'minutes', target: 30 },
    lessons,
    books: SAMPLE_BOOKS,
    streak: { currentStreak: 4, longestStreak: 4, lastMasteryDate: '2026-11-25' },
    todayTrackedMinutes: 10,
    srsOverrides: {},
    language: 'en',
    now,
  });

  assert.equal(reminder.goalCompletedToday, false);
  assert.equal(reminder.goalRemaining, 20);
  assert.equal(reminder.srsOverdueCount, 1);
  assert.equal(reminder.targetBookId, 'book_alg');
  assert.equal(reminder.targetTopicId, 't_discriminant');
  assert.match(reminder.title, /1 overdue SRS topic/);
  assert.match(reminder.body, /20 min remaining/);
  assert.match(reminder.body, /Discriminant Formula/);
  assert.match(reminder.body, /4-day streak/);
});

test('buildPersonalizedStudyReminder localizes Uzbek and Russian reminders cleanly', () => {
  const now = new Date('2026-11-26T12:00:00Z');
  const uz = buildPersonalizedStudyReminder({
    goal: { type: 'topics', target: 2 },
    lessons: [],
    books: SAMPLE_BOOKS,
    streak: { currentStreak: 0, longestStreak: 0 },
    todayTrackedMinutes: 0,
    srsOverrides: {},
    language: 'uz-latn',
    now,
  });
  assert.match(uz.body, /2 ta mavzu qoldi/);
  assert.match(uz.body, /Discriminant Formula/);

  const ru = buildPersonalizedStudyReminder({
    goal: { type: 'minutes', target: 25 },
    lessons: [],
    books: SAMPLE_BOOKS,
    streak: { currentStreak: 0, longestStreak: 0 },
    todayTrackedMinutes: 25,
    srsOverrides: {},
    language: 'ru',
    now,
  });
  assert.equal(ru.goalCompletedToday, true);
  assert.match(ru.title, /цель дня выполнена/);
});

test('isReminderDueNow prevents duplicate triggers on the same local date', () => {
  const now = new Date(2026, 10, 26, 19, 15, 0);
  assert.equal(
    isReminderDueNow({
      enabled: true,
      preferredTime: '19:00',
      lastSentDateKey: '2026-11-25',
      now,
    }),
    true
  );
  assert.equal(
    isReminderDueNow({
      enabled: true,
      preferredTime: '19:00',
      lastSentDateKey: '2026-11-26',
      now,
    }),
    false
  );
  assert.equal(
    isReminderDueNow({
      enabled: true,
      preferredTime: '20:00',
      lastSentDateKey: '2026-11-25',
      now,
    }),
    false
  );
  assert.equal(
    isReminderDueNow({
      enabled: false,
      preferredTime: '19:00',
      lastSentDateKey: '2026-11-25',
      now,
    }),
    false
  );
});
