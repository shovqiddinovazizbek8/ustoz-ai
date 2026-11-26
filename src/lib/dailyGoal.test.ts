import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDailyGoalProgress, sanitizeDailyGoal } from './dailyGoal';
import { toLocalDateKey, shiftDateKey } from './streak';
import type { LessonSession } from '../types';

test('sanitizeDailyGoal clamps targets safely for minutes and topics', () => {
  assert.deepEqual(sanitizeDailyGoal({ type: 'minutes', target: 45 }), {
    type: 'minutes',
    target: 45,
  });
  assert.deepEqual(sanitizeDailyGoal({ type: 'minutes', target: 999 }), {
    type: 'minutes',
    target: 300,
  });
  assert.deepEqual(sanitizeDailyGoal({ type: 'topics', target: 0 }), {
    type: 'topics',
    target: 1,
  });
  assert.deepEqual(sanitizeDailyGoal({ type: 'topics', target: 50 }), {
    type: 'topics',
    target: 20,
  });
});

test('buildDailyGoalProgress calculates minutes and completed topics accurately', () => {
  const now = new Date(2026, 10, 26, 15, 0, 0);
  const todayKey = toLocalDateKey(now);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  const lessons: LessonSession[] = [
    {
      lessonId: 'l1',
      ownerId: 'u1',
      bookId: 'b1',
      topicId: 't1',
      topicTitle: 'Topic 1',
      inferredLevel: 'lyceum',
      language: 'en',
      masteryScore: 96,
      pillars: { concept: 96, examples: 96, independent: 96, application: 96 },
      unlockedNext: true,
      weakSkills: [],
      mistakeCount: 0,
      avoidanceCount: 0,
      personaState: 'early_patient',
      updatedAt: `${todayKey}T12:00:00`,
      messages: [
        { id: '1', role: 'tutor', text: 'Hi', timestamp: `${todayKey}T11:50:00` },
        { id: '2', role: 'student', text: 'Ans 1', timestamp: `${todayKey}T11:52:00` },
        { id: '3', role: 'tutor', text: 'Next', timestamp: `${todayKey}T11:54:00` },
        { id: '4', role: 'student', text: 'Ans 2', timestamp: `${todayKey}T11:56:00` },
      ],
    },
    {
      lessonId: 'l2',
      ownerId: 'u1',
      bookId: 'b1',
      topicId: 't2',
      topicTitle: 'Topic 2',
      inferredLevel: 'lyceum',
      language: 'en',
      masteryScore: 98,
      pillars: { concept: 98, examples: 98, independent: 98, application: 98 },
      unlockedNext: true,
      weakSkills: [],
      mistakeCount: 0,
      avoidanceCount: 0,
      personaState: 'early_patient',
      updatedAt: `${yesterdayKey}T15:00:00`,
      messages: [],
    },
  ];

  const minProgress = buildDailyGoalProgress({
    goal: { type: 'minutes', target: 20 },
    lessons,
    todayTrackedMinutes: 22,
    days: 7,
    language: 'en',
    now,
  });

  assert.equal(minProgress.todayValue, 22);
  assert.equal(minProgress.completedToday, true);
  assert.equal(minProgress.percent, 100);
  assert.equal(minProgress.remaining, 0);
  assert.equal(minProgress.series.length, 7);

  const topicProgress = buildDailyGoalProgress({
    goal: { type: 'topics', target: 2 },
    lessons,
    days: 7,
    language: 'en',
    now,
  });

  assert.equal(topicProgress.todayValue, 1);
  assert.equal(topicProgress.completedToday, false);
  assert.equal(topicProgress.percent, 50);
  assert.equal(topicProgress.remaining, 1);
});
