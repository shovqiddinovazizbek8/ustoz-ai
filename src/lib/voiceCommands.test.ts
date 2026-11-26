import assert from 'node:assert/strict';
import test from 'node:test';
import { filterVoiceCommands, VOICE_COMMANDS } from './voiceCommands';
import type { AppLanguage } from '../types';

const LANGUAGES: AppLanguage[] = ['en', 'uz-latn', 'uz-cyrl', 'ru'];

test('VOICE_COMMANDS covers all 3 categories with complete 4-language copy', () => {
  const categories = new Set(VOICE_COMMANDS.map((cmd) => cmd.category));
  assert.deepEqual(Array.from(categories).sort(), ['controls', 'navigation', 'study']);

  for (const cmd of VOICE_COMMANDS) {
    for (const lang of LANGUAGES) {
      assert.ok(cmd.title[lang].trim().length > 0, `Missing title for ${cmd.id} in ${lang}`);
      assert.ok(cmd.effect[lang].trim().length > 0, `Missing effect for ${cmd.id} in ${lang}`);
      assert.ok(
        cmd.phrases[lang].length >= 1 && cmd.phrases[lang][0].trim().length > 0,
        `Missing phrase for ${cmd.id} in ${lang}`
      );
    }
  }
});

test('filterVoiceCommands returns all items for all and narrows cleanly by category', () => {
  assert.equal(filterVoiceCommands('all').length, VOICE_COMMANDS.length);
  const study = filterVoiceCommands('study');
  assert.ok(study.length >= 2);
  assert.ok(study.every((c) => c.category === 'study'));
  const controls = filterVoiceCommands('controls');
  assert.ok(controls.length >= 2);
  assert.ok(controls.every((c) => c.category === 'controls'));
});
