import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_NAME,
  DEFAULT_VOICE_SETTINGS,
  getVoiceOption,
  parseVoiceSettings,
  sanitizeVoiceName,
  TUTOR_VOICE_OPTIONS,
} from './voiceSettings.ts';

test('TUTOR_VOICE_OPTIONS exposes official Gemini prebuilt voice models with localized copy', () => {
  const ids = TUTOR_VOICE_OPTIONS.map((v) => v.id);
  assert.deepEqual(ids, ['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr']);

  for (const voice of TUTOR_VOICE_OPTIONS) {
    assert.ok(voice.toneTag.en.length > 0);
    assert.ok(voice.toneTag['uz-latn'].length > 0);
    assert.ok(voice.toneTag['uz-cyrl'].length > 0);
    assert.ok(voice.toneTag.ru.length > 0);
    assert.ok(voice.samplePhrase['uz-latn'].length > 10);
  }
});

test('sanitizeVoiceName validates known voices and falls back safely', () => {
  assert.equal(sanitizeVoiceName('Kore'), 'Kore');
  assert.equal(sanitizeVoiceName('Zephyr'), 'Zephyr');
  assert.equal(sanitizeVoiceName('invalid-voice'), DEFAULT_VOICE_NAME);
  assert.equal(sanitizeVoiceName(null), DEFAULT_VOICE_NAME);
  assert.equal(sanitizeVoiceName(123), DEFAULT_VOICE_NAME);
});

test('parseVoiceSettings restores valid JSON and recovers cleanly from corrupt values', () => {
  assert.deepEqual(
    parseVoiceSettings(JSON.stringify({ autoSpeak: false, voiceName: 'Puck' })),
    { autoSpeak: false, voiceName: 'Puck' }
  );
  assert.deepEqual(
    parseVoiceSettings(JSON.stringify({ autoSpeak: 'yes', voiceName: 'Unknown' })),
    { autoSpeak: DEFAULT_VOICE_SETTINGS.autoSpeak, voiceName: DEFAULT_VOICE_NAME }
  );
  assert.deepEqual(parseVoiceSettings('{not-json'), DEFAULT_VOICE_SETTINGS);
  assert.equal(getVoiceOption('Fenrir').id, 'Fenrir');
});
