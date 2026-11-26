import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSrsSchedule,
  computeSm2Quality,
  computeSm2Schedule,
  estimateRetentionPercent,
} from './spacedRepetition';
import { SAMPLE_BOOK, SAMPLE_LESSONS } from './sampleBook';
import type { LessonSession } from '../types';

function makeLesson(overrides: Partial<LessonSession>): LessonSession {
  return {
    lessonId: 'l_1',
    ownerId: 'u_1',
    bookId: SAMPLE_BOOK.bookId,
    topicId: 'topic_kinematics_1',
    topicTitle: '1.1 Uniformly Accelerated Motion',
    inferredLevel: 'lyceum',
    language: 'en',
    masteryScore: 85,
    pillars: { concept: 85, examples: 85, independent: 85, application: 85 },
    unlockedNext: false,
    weakSkills: [],
    mistakeCount: 0,
    avoidanceCount: 0,
    personaState: 'early_patient',
    messages: [],
    ...overrides,
  };
}

test('computeSm2Quality scales mastery score and penalizes repeated avoidance', () => {
  assert.equal(
    computeSm2Quality(makeLesson({ masteryScore: 97, mistakeCount: 1 })),
    5
  );
  assert.equal(
    computeSm2Quality(makeLesson({ masteryScore: 72, mistakeCount: 1 })),
    3
  );
  assert.equal(
    computeSm2Quality(makeLesson({ masteryScore: 72, avoidanceCount: 2 })),
    2
  );
  assert.equal(
    computeSm2Quality(makeLesson({ masteryScore: 40 })),
    2
  );
});

test('computeSm2Schedule assigns shorter intervals to fragile mastery and expands on repeat mastery', () => {
  const weak = computeSm2Schedule({
    quality: 2,
    distinctStudyDays: 1,
    masteryScore: 52,
    weakSkillsCount: 2,
  });
  assert.equal(weak.intervalDays, 1);

  const solidRepeat = computeSm2Schedule({
    quality: 5,
    distinctStudyDays: 4,
    masteryScore: 98,
    weakSkillsCount: 0,
  });
  assert.ok(solidRepeat.intervalDays >= 6, `Expected >= 6 days, got ${solidRepeat.intervalDays}`);
  assert.ok(solidRepeat.easeFactor >= 2.5);
});

test('buildSrsSchedule surfaces due_today and overdue topics first by priority', () => {
  const now = new Date('2026-04-10T12:00:00Z');
  const lessons: LessonSession[] = [
    // Studied 5 days ago at 96% once (interval 3d -> overdue by 2d)
    makeLesson({
      lessonId: 'l_overdue',
      topicId: 'topic_kinematics_1',
      masteryScore: 96,
      updatedAt: '2026-04-05T10:00:00Z',
    }),
    // Studied 1 day ago at 70% with weak skills (interval 1d -> due today)
    makeLesson({
      lessonId: 'l_due',
      topicId: 'topic_kinematics_2',
      masteryScore: 70,
      weakSkills: ['Peak height equation'],
      updatedAt: '2026-04-09T10:00:00Z',
    }),
    // Studied today at 98% (interval 3d -> upcoming in 3d)
    makeLesson({
      lessonId: 'l_fresh',
      topicId: 'topic_dynamics_1',
      masteryScore: 98,
      updatedAt: '2026-04-10T09:00:00Z',
    }),
  ];

  const schedule = buildSrsSchedule({
    lessons,
    books: [SAMPLE_BOOK],
    now,
  });

  assert.equal(schedule.overdueCount, 1);
  assert.equal(schedule.dueTodayCount, 2);
  assert.equal(schedule.upcomingCount, 1);
  assert.equal(schedule.dueItems[0].topicId, 'topic_kinematics_1');
  assert.equal(schedule.dueItems[0].status, 'overdue');
  assert.equal(schedule.dueItems[1].topicId, 'topic_kinematics_2');
  assert.equal(schedule.dueItems[1].status, 'due_today');
  assert.equal(schedule.upcomingItems[0].topicId, 'topic_dynamics_1');
});

test('estimateRetentionPercent decays smoothly as days elapse', () => {
  const fresh = estimateRetentionPercent({
    daysSinceLastStudy: 0,
    intervalDays: 3,
    masteryScore: 95,
  });
  const later = estimateRetentionPercent({
    daysSinceLastStudy: 5,
    intervalDays: 3,
    masteryScore: 95,
  });
  assert.ok(fresh > later);
  assert.ok(later >= 5 && later <= 100);
});

test('buildSrsSchedule surfaces actionable sample due items on initial demo data', () => {
  const schedule = buildSrsSchedule({
    lessons: Object.values(SAMPLE_LESSONS),
    books: [SAMPLE_BOOK],
  });
  assert.ok(schedule.allItems.length >= 2);
  assert.ok(schedule.dueTodayCount >= 1);
});
