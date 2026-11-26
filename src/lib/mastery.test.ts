import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUnlockNextTopic,
  computeWeightedMastery,
  detectTopicBypassAttempt,
  mergeMasteryEvaluation,
  selectTutorPersonaState,
} from './mastery';

test('95% mastery gate keeps next topic locked below 95 and unlocks at 95+', () => {
  const lowScore = computeWeightedMastery({
    concept: 95,
    examples: 90,
    independent: 95,
    application: 92,
  });
  assert.equal(lowScore, 93);
  assert.equal(canUnlockNextTopic(lowScore), false);
  assert.equal(canUnlockNextTopic(94), false);
  assert.equal(canUnlockNextTopic(95), true);
  assert.equal(canUnlockNextTopic(100), true);
  assert.equal(canUnlockNextTopic(80, 80), true);
  assert.equal(canUnlockNextTopic(79, 80), false);
  assert.equal(canUnlockNextTopic(93, 90), true);
});

test('adaptive tutor persona escalates from patient to diagnostic to firm', () => {
  assert.equal(selectTutorPersonaState(0, 0), 'early_patient');
  assert.equal(selectTutorPersonaState(1, 0), 'early_patient');
  assert.equal(selectTutorPersonaState(2, 0), 'focused_diagnostic');
  assert.equal(selectTutorPersonaState(0, 1), 'focused_diagnostic');
  assert.equal(selectTutorPersonaState(2, 2), 'firm_concise');
  assert.equal(selectTutorPersonaState(4, 1), 'firm_concise');
});

test('detectTopicBypassAttempt catches topic skip requests across languages', () => {
  assert.equal(detectTopicBypassAttempt('Skip this topic and go to the next chapter'), true);
  assert.equal(detectTopicBypassAttempt('Keyingi mavzuga o‘tib ketaylik'), true);
  assert.equal(detectTopicBypassAttempt('Кейинги мавзуга ўтиб кетайлик'), true);
  assert.equal(detectTopicBypassAttempt('Перейдем к следующей теме'), true);
  assert.equal(detectTopicBypassAttempt('Here is my solution: x = 5'), false);

  const unchanged = mergeMasteryEvaluation(
    { concept: 60, examples: 55, independent: 50, application: 50 },
    { concept: 100, examples: 100, independent: 100, application: 100 },
    true
  );
  assert.deepEqual(unchanged, { concept: 60, examples: 55, independent: 50, application: 50 });
});
