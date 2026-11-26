import type { PlanSource, PlanTier, PlatformSettings, UserProfile } from '../types';

export function clampPassingMasteryPercent(value?: number | null): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 95;
  return Math.max(50, Math.min(100, Math.round(num)));
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  proMonthlyPriceUsd: 9,
  proYearlyPriceUsd: 79,
  freeMaxBooks: 3,
  freeMaxVoiceMinutes: 10,
  proMaxBooks: 200,
  proMaxVoiceMinutes: 600,
  promoEnabled: true,
  promoTop100Months: 12,
  promoNext400Months: 1,
  passingMasteryPercent: 95,
  telegramUsername: '',
  featureFlags: {
    voiceTutor: true,
    ocrExtraction: true,
    notesExport: true,
    appleSignInEnabled: true,
  },
};

export interface PromotionAllocation {
  plan: PlanTier;
  planSource: PlanSource;
  monthsGranted: number;
  planStartedAt: string;
  planExpiresAt: string | null;
}

export function addMonthsIso(start: Date, months: number): string {
  const next = new Date(start.getTime());
  const originalDay = next.getUTCDate();
  next.setUTCMonth(next.getUTCMonth() + months);
  if (next.getUTCDate() !== originalDay) {
    next.setUTCDate(0);
  }
  return next.toISOString();
}

export function calculateRegistrationPromotion(
  registrationNumber: number,
  settings: PlatformSettings,
  now: Date = new Date()
): PromotionAllocation {
  const startedAt = now.toISOString();
  if (!settings.promoEnabled || registrationNumber < 1 || registrationNumber > 500) {
    return {
      plan: 'free',
      planSource: 'free',
      monthsGranted: 0,
      planStartedAt: startedAt,
      planExpiresAt: null,
    };
  }

  if (registrationNumber <= 100 && settings.promoTop100Months > 0) {
    return {
      plan: 'pro',
      planSource: 'promo_top100',
      monthsGranted: settings.promoTop100Months,
      planStartedAt: startedAt,
      planExpiresAt: addMonthsIso(now, settings.promoTop100Months),
    };
  }

  if (registrationNumber <= 500 && settings.promoNext400Months > 0) {
    return {
      plan: 'pro',
      planSource: 'promo_top500',
      monthsGranted: settings.promoNext400Months,
      planStartedAt: startedAt,
      planExpiresAt: addMonthsIso(now, settings.promoNext400Months),
    };
  }

  return {
    plan: 'free',
    planSource: 'free',
    monthsGranted: 0,
    planStartedAt: startedAt,
    planExpiresAt: null,
  };
}

export function getEffectivePlan(
  profile: Pick<UserProfile, 'plan' | 'planExpiresAt'> | null | undefined,
  now: Date = new Date()
): PlanTier {
  if (!profile || profile.plan !== 'pro') return 'free';
  if (!profile.planExpiresAt) return 'pro';
  const expiry = new Date(profile.planExpiresAt);
  if (Number.isNaN(expiry.getTime())) return 'free';
  return expiry.getTime() > now.getTime() ? 'pro' : 'free';
}

export function getRemainingPromoSummary(registrationCount: number, settings: PlatformSettings) {
  const safeCount = Math.max(0, registrationCount);
  const top100Remaining = settings.promoEnabled ? Math.max(0, 100 - safeCount) : 0;
  const next400Remaining = settings.promoEnabled
    ? Math.max(0, 500 - Math.max(100, safeCount))
    : 0;
  return {
    top100Remaining,
    next400Remaining,
    totalRemaining: top100Remaining + next400Remaining,
  };
}
