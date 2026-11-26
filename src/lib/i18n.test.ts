import test from 'node:test';
import assert from 'node:assert/strict';
import { getTranslations, LANGUAGE_OPTIONS } from './i18n';

test('supports exact four required languages without Kazakh', () => {
  assert.deepEqual(
    LANGUAGE_OPTIONS.map((l) => l.code),
    ['uz-latn', 'uz-cyrl', 'ru', 'en']
  );

  for (const option of LANGUAGE_OPTIONS) {
    const dict = getTranslations(option.code);
    assert.equal(dict.brandName, 'Ustoz AI');
    assert.ok(dict.heroHeading.length > 5);
    assert.ok(dict.masteryUnlockRule.includes('95%'));
  }
});
