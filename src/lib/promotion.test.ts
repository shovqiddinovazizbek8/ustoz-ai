import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRegistrationPromotion,
  DEFAULT_PLATFORM_SETTINGS,
  getEffectivePlan,
  getRemainingPromoSummary,
} from './promotion';

test('First 100 registrations receive 12 months of Pro free', () => {
  const now = new Date('2026-01-15T12:00:00.000Z');
  const first = calculateRegistrationPromotion(1, DEFAULT_PLATFORM_SETTINGS, now);
  const hundredth = calculateRegistrationPromotion(100, DEFAULT_PLATFORM_SETTINGS, now);

  assert.equal(first.plan, 'pro');
  assert.equal(first.planSource, 'promo_top100');
  assert.equal(first.monthsGranted, 12);
  assert.equal(first.planExpiresAt, '2027-01-15T12:00:00.000Z');

  assert.equal(hundredth.plan, 'pro');
  assert.equal(hundredth.planSource, 'promo_top100');
});

test('Registrations 101 to 500 receive 1 month of Pro free', () => {
  const now = new Date('2026-01-15T12:00:00.000Z');
  const slot101 = calculateRegistrationPromotion(101, DEFAULT_PLATFORM_SETTINGS, now);
  const slot500 = calculateRegistrationPromotion(500, DEFAULT_PLATFORM_SETTINGS, now);

  assert.equal(slot101.plan, 'pro');
  assert.equal(slot101.planSource, 'promo_top500');
  assert.equal(slot101.monthsGranted, 1);
  assert.equal(slot101.planExpiresAt, '2026-02-15T12:00:00.000Z');
  assert.equal(slot500.planSource, 'promo_top500');
});

test('Registrations after 500 receive standard Free plan', () => {
  const now = new Date('2026-01-15T12:00:00.000Z');
  const slot501 = calculateRegistrationPromotion(501, DEFAULT_PLATFORM_SETTINGS, now);

  assert.equal(slot501.plan, 'free');
  assert.equal(slot501.planSource, 'free');
  assert.equal(slot501.monthsGranted, 0);
  assert.equal(slot501.planExpiresAt, null);
});

test('getEffectivePlan falls back to free after expiry', () => {
  const expired = getEffectivePlan(
    { plan: 'pro', planExpiresAt: '2026-01-01T00:00:00.000Z' },
    new Date('2026-02-01T00:00:00.000Z')
  );
  const active = getEffectivePlan(
    { plan: 'pro', planExpiresAt: '2026-06-01T00:00:00.000Z' },
    new Date('2026-02-01T00:00:00.000Z')
  );
  assert.equal(expired, 'free');
  assert.equal(active, 'pro');

  const remaining = getRemainingPromoSummary(125, DEFAULT_PLATFORM_SETTINGS);
  assert.equal(remaining.top100Remaining, 0);
  assert.equal(remaining.next400Remaining, 375);
});
