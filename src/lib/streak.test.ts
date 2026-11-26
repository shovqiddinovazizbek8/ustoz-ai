import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveStreakStatus,
  recordMasteryCompletion,
  shiftDateKey,
} from './streak';

test('first mastery sets currentStreak and longestStreak to 1', () => {
  const next = recordMasteryCompletion(null, '2026-11-25');
  assert.equal(next.currentStreak, 1);
  assert.equal(next.longestStreak, 1);
  assert.equal(next.lastMasteryDate, '2026-11-25');
  assert.deepEqual(next.streakHistoryDates, ['2026-11-25']);
});

test('completing another lesson on the same day does not double-increment streak', () => {
  const day1 = recordMasteryCompletion(null, '2026-11-25');
  const day1Again = recordMasteryCompletion(day1, '2026-11-25');
  assert.equal(day1Again.currentStreak, 1);
  assert.equal(day1Again.longestStreak, 1);
  assert.deepEqual(day1Again.streakHistoryDates, ['2026-11-25']);
});

test('consecutive days increment streak and update longestStreak', () => {
  let state = recordMasteryCompletion(null, '2026-11-23');
  state = recordMasteryCompletion(state, '2026-11-24');
  state = recordMasteryCompletion(state, '2026-11-25');
  assert.equal(state.currentStreak, 3);
  assert.equal(state.longestStreak, 3);
  assert.equal(state.lastMasteryDate, '2026-11-25');
});

test('missing a full calendar day resets currentStreak to 1 while preserving longestStreak', () => {
  let state = recordMasteryCompletion(null, '2026-11-20');
  state = recordMasteryCompletion(state, '2026-11-21');
  state = recordMasteryCompletion(state, '2026-11-22');
  assert.equal(state.longestStreak, 3);

  // Skipped 2026-11-23 and mastered on 2026-11-24
  state = recordMasteryCompletion(state, '2026-11-24');
  assert.equal(state.currentStreak, 1);
  assert.equal(state.longestStreak, 3);
});

test('getEffectiveStreakStatus reports active, atRisk, and broken states accurately', () => {
  const state = {
    currentStreak: 4,
    longestStreak: 6,
    lastMasteryDate: '2026-11-24',
    streakHistoryDates: ['2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24'],
  };

  // On 2026-11-24 -> completed today
  const sameDay = getEffectiveStreakStatus(state, '2026-11-24', 'en');
  assert.equal(sameDay.displayStreak, 4);
  assert.equal(sameDay.completedToday, true);
  assert.equal(sameDay.atRisk, false);
  assert.equal(sameDay.last7Days.length, 7);
  assert.equal(sameDay.last7Days[6].isToday, true);
  assert.equal(sameDay.last7Days[6].completed, true);

  // On 2026-11-25 -> yesterday was mastered, today not yet -> atRisk
  const nextDay = getEffectiveStreakStatus(state, '2026-11-25', 'en');
  assert.equal(nextDay.displayStreak, 4);
  assert.equal(nextDay.completedToday, false);
  assert.equal(nextDay.atRisk, true);

  // On 2026-11-26 -> missed a full day -> displayStreak resets to 0
  const missedDay = getEffectiveStreakStatus(state, '2026-11-26', 'en');
  assert.equal(missedDay.displayStreak, 0);
  assert.equal(missedDay.longestStreak, 6);
  assert.equal(missedDay.atRisk, false);
});

test('streakHistoryDates stays bounded to last 14 entries and shiftDateKey handles month boundaries', () => {
  assert.equal(shiftDateKey('2026-03-01', -1), '2026-02-28');
  let state = recordMasteryCompletion(null, '2026-11-01');
  for (let day = 2; day <= 20; day += 1) {
    state = recordMasteryCompletion(state, `2026-11-${String(day).padStart(2, '0')}`);
  }
  assert.equal(state.currentStreak, 20);
  assert.equal(state.streakHistoryDates.length, 14);
  assert.equal(state.streakHistoryDates[0], '2026-11-07');
  assert.equal(state.streakHistoryDates[13], '2026-11-20');
});
