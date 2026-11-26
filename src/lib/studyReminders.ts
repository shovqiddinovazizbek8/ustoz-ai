import { buildDailyGoalProgress } from './dailyGoal';
import { buildSrsSchedule, loadSrsOverrides, type SrsManualOverride } from './spacedRepetition';
import { getEffectiveStreakStatus, toLocalDateKey, type StreakState } from './streak';
import type {
  AppLanguage,
  BookRecord,
  DailyLearningGoal,
  LessonSession,
  ReminderDeliveryMode,
} from '../types';

export interface StudyReminderPrefs {
  enabled: boolean;
  preferredTime: string;
  timezone: string;
  fcmToken: string;
  deliveryMode: ReminderDeliveryMode;
  lastSentDateKey: string;
  lastReminderTitle?: string;
  lastReminderBody?: string;
}

export interface PersonalizedStudyReminder {
  title: string;
  body: string;
  goalRemaining: number;
  goalTarget: number;
  goalType: DailyLearningGoal['type'];
  goalCompletedToday: boolean;
  srsDueCount: number;
  srsOverdueCount: number;
  streakDays: number;
  streakAtRisk: boolean;
  targetBookId: string | null;
  targetBookTitle: string | null;
  targetTopicId: string | null;
  targetTopicTitle: string | null;
  targetRetentionPercent: number | null;
}

const REMINDER_PREFS_STORAGE_KEY = 'ustoz_study_reminder_prefs_v1';

export function detectLocalTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && tz.length <= 64 ? tz : 'Asia/Tashkent';
  } catch {
    return 'Asia/Tashkent';
  }
}

export function sanitizeReminderTime(input?: string | null): string {
  const raw = String(input || '').trim();
  const match = raw.match(/^([01][0-9]|2[0-3]):([0-5][0-9])$/);
  if (match) return raw;
  return '19:00';
}

export function getDefaultReminderPrefs(): StudyReminderPrefs {
  return {
    enabled: false,
    preferredTime: '19:00',
    timezone: detectLocalTimezone(),
    fcmToken: '',
    deliveryMode: 'none',
    lastSentDateKey: '',
  };
}

export function loadStudyReminderPrefsLocal(): StudyReminderPrefs {
  const fallback = getDefaultReminderPrefs();
  try {
    const raw = localStorage.getItem(REMINDER_PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudyReminderPrefs>;
    return {
      enabled: Boolean(parsed.enabled),
      preferredTime: sanitizeReminderTime(parsed.preferredTime),
      timezone:
        typeof parsed.timezone === 'string' && parsed.timezone.trim()
          ? parsed.timezone.trim().slice(0, 64)
          : fallback.timezone,
      fcmToken: typeof parsed.fcmToken === 'string' ? parsed.fcmToken.slice(0, 512) : '',
      deliveryMode:
        parsed.deliveryMode === 'fcm' ||
        parsed.deliveryMode === 'browser_push' ||
        parsed.deliveryMode === 'none'
          ? parsed.deliveryMode
          : 'none',
      lastSentDateKey:
        typeof parsed.lastSentDateKey === 'string' &&
        /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(parsed.lastSentDateKey)
          ? parsed.lastSentDateKey
          : '',
      lastReminderTitle:
        typeof parsed.lastReminderTitle === 'string'
          ? parsed.lastReminderTitle.slice(0, 160)
          : undefined,
      lastReminderBody:
        typeof parsed.lastReminderBody === 'string'
          ? parsed.lastReminderBody.slice(0, 400)
          : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveStudyReminderPrefsLocal(
  prefs: StudyReminderPrefs
): StudyReminderPrefs {
  const clean: StudyReminderPrefs = {
    ...prefs,
    preferredTime: sanitizeReminderTime(prefs.preferredTime),
    timezone: (prefs.timezone || detectLocalTimezone()).slice(0, 64),
    fcmToken: String(prefs.fcmToken || '').slice(0, 512),
    lastSentDateKey: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(prefs.lastSentDateKey || '')
      ? prefs.lastSentDateKey
      : '',
  };
  try {
    localStorage.setItem(REMINDER_PREFS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage quota errors
  }
  return clean;
}

export function buildPersonalizedStudyReminder(params: {
  goal: DailyLearningGoal;
  lessons: LessonSession[];
  books: BookRecord[];
  streak?: Partial<StreakState> | null;
  todayTrackedMinutes?: number;
  passingScore?: number;
  srsOverrides?: Record<string, SrsManualOverride>;
  language: AppLanguage;
  now?: Date;
}): PersonalizedStudyReminder {
  const {
    goal,
    lessons,
    books,
    streak,
    todayTrackedMinutes = 0,
    passingScore = 95,
    srsOverrides,
    language,
    now = new Date(),
  } = params;

  const todayKey = toLocalDateKey(now);
  const goalProgress = buildDailyGoalProgress({
    goal,
    lessons,
    streak,
    todayTrackedMinutes,
    passingScore,
    language,
    now,
  });

  const srs = buildSrsSchedule({
    lessons,
    books,
    passingScore,
    overrides:
      srsOverrides ?? (typeof window !== 'undefined' ? loadSrsOverrides() : {}),
    now,
  });

  const streakStatus = getEffectiveStreakStatus(streak, todayKey);
  const topDue = srs.dueItems[0] || srs.upcomingItems[0] || null;
  const fallbackTopic = !topDue && books[0]?.chapters?.[0]?.topics?.[0]
    ? {
        bookId: books[0].bookId,
        bookTitle: books[0].title,
        topicId: books[0].chapters[0].topics[0].topicId,
        topicTitle: books[0].chapters[0].topics[0].title,
        retentionPercent: null as number | null,
      }
    : null;

  const targetBookId = topDue?.bookId ?? fallbackTopic?.bookId ?? null;
  const targetBookTitle = topDue?.bookTitle ?? fallbackTopic?.bookTitle ?? null;
  const targetTopicId = topDue?.topicId ?? fallbackTopic?.topicId ?? null;
  const targetTopicTitle = topDue?.topicTitle ?? fallbackTopic?.topicTitle ?? null;
  const targetRetentionPercent = topDue ? topDue.retentionPercent : null;

  const { title, body } = formatReminderCopy({
    language,
    goalType: goalProgress.goal.type,
    goalRemaining: goalProgress.remaining,
    goalCompletedToday: goalProgress.completedToday,
    srsDueCount: srs.dueTodayCount,
    srsOverdueCount: srs.overdueCount,
    streakDays: streakStatus.displayStreak,
    streakAtRisk: streakStatus.atRisk,
    targetTopicTitle,
    targetRetentionPercent,
  });

  return {
    title: title.slice(0, 160),
    body: body.slice(0, 400),
    goalRemaining: goalProgress.remaining,
    goalTarget: goalProgress.target,
    goalType: goalProgress.goal.type,
    goalCompletedToday: goalProgress.completedToday,
    srsDueCount: srs.dueTodayCount,
    srsOverdueCount: srs.overdueCount,
    streakDays: streakStatus.displayStreak,
    streakAtRisk: streakStatus.atRisk,
    targetBookId,
    targetBookTitle,
    targetTopicId,
    targetTopicTitle,
    targetRetentionPercent,
  };
}

function formatReminderCopy(params: {
  language: AppLanguage;
  goalType: DailyLearningGoal['type'];
  goalRemaining: number;
  goalCompletedToday: boolean;
  srsDueCount: number;
  srsOverdueCount: number;
  streakDays: number;
  streakAtRisk: boolean;
  targetTopicTitle: string | null;
  targetRetentionPercent: number | null;
}): { title: string; body: string } {
  const {
    language,
    goalType,
    goalRemaining,
    goalCompletedToday,
    srsDueCount,
    srsOverdueCount,
    streakDays,
    streakAtRisk,
    targetTopicTitle,
    targetRetentionPercent,
  } = params;

  const parts: string[] = [];

  if (language === 'uz-latn') {
    const title =
      srsOverdueCount > 0
        ? `${srsOverdueCount} ta mavzuda muddati o‘tgan takrorlash`
        : !goalCompletedToday
          ? 'Bugungi o‘qish maqsadingiz kutmoqda'
          : srsDueCount > 0
            ? `${srsDueCount} ta SRS mavzusini takrorlang`
            : 'Ajoyib natija — bugungi reja bajarildi';

    if (!goalCompletedToday) {
      parts.push(
        goalType === 'minutes'
          ? `Kunlik maqsaddan ${goalRemaining} daqiqa qoldi.`
          : `Kunlik maqsaddan ${goalRemaining} ta mavzu qoldi.`
      );
    } else {
      parts.push('Bugungi kunlik o‘qish maqsadingiz bajarildi.');
    }

    if (srsDueCount > 0 && targetTopicTitle) {
      const retNote =
        targetRetentionPercent !== null ? ` (${targetRetentionPercent}% xotira)` : '';
      parts.push(`SRS takrorlash: «${targetTopicTitle}»${retNote}.`);
    } else if (targetTopicTitle) {
      parts.push(`Tavsiya etilgan mavzu: «${targetTopicTitle}».`);
    }

    if (streakAtRisk && streakDays > 0) {
      parts.push(`${streakDays} kunlik seriyangizni saqlash uchun bugun yakunlang.`);
    }

    return { title, body: parts.join(' ') };
  }

  if (language === 'uz-cyrl') {
    const title =
      srsOverdueCount > 0
        ? `${srsOverdueCount} та мавзуда муддати ўтган такрорлаш`
        : !goalCompletedToday
          ? 'Бугунги ўқиш мақсадингиз кутмоқда'
          : srsDueCount > 0
            ? `${srsDueCount} та SRS мавзусини такрорланг`
            : 'Ажойиб натижа — бугунги режа бажарилди';

    if (!goalCompletedToday) {
      parts.push(
        goalType === 'minutes'
          ? `Кунлик мақсаддан ${goalRemaining} дақиқа қолди.`
          : `Кунлик мақсаддан ${goalRemaining} та мавзу қолди.`
      );
    } else {
      parts.push('Бугунги кунлик ўқиш мақсадингиз бажарилди.');
    }

    if (srsDueCount > 0 && targetTopicTitle) {
      const retNote =
        targetRetentionPercent !== null ? ` (${targetRetentionPercent}% хотира)` : '';
      parts.push(`SRS такрорлаш: «${targetTopicTitle}»${retNote}.`);
    } else if (targetTopicTitle) {
      parts.push(`Тавсия этилган мавзу: «${targetTopicTitle}».`);
    }

    if (streakAtRisk && streakDays > 0) {
      parts.push(`${streakDays} кунлик сериянгизни сақлаш учун бугун якунланг.`);
    }

    return { title, body: parts.join(' ') };
  }

  if (language === 'ru') {
    const title =
      srsOverdueCount > 0
        ? `${srsOverdueCount} просроченных тем для повторения`
        : !goalCompletedToday
          ? 'Пора завершить цель дня в Ustoz AI'
          : srsDueCount > 0
            ? `${srsDueCount} тем на повторение (SRS)`
            : 'Отличная работа — цель дня выполнена';

    if (!goalCompletedToday) {
      parts.push(
        goalType === 'minutes'
          ? `До цели дня осталось ${goalRemaining} мин.`
          : `До цели дня осталось ${goalRemaining} тем.`
      );
    } else {
      parts.push('Ежедневная цель обучения на сегодня выполнена.');
    }

    if (srsDueCount > 0 && targetTopicTitle) {
      const retNote =
        targetRetentionPercent !== null ? ` (память ${targetRetentionPercent}%)` : '';
      parts.push(`SRS-повтор: «${targetTopicTitle}»${retNote}.`);
    } else if (targetTopicTitle) {
      parts.push(`Рекомендуемая тема: «${targetTopicTitle}».`);
    }

    if (streakAtRisk && streakDays > 0) {
      parts.push(`Завершите сегодня, чтобы сохранить серию (${streakDays} дн.).`);
    }

    return { title, body: parts.join(' ') };
  }

  const title =
    srsOverdueCount > 0
      ? `${srsOverdueCount} overdue SRS topic${srsOverdueCount > 1 ? 's' : ''} waiting`
      : !goalCompletedToday
        ? 'Your daily study goal is waiting'
        : srsDueCount > 0
          ? `${srsDueCount} SRS topic${srsDueCount > 1 ? 's' : ''} due for review`
          : 'Great job — daily study goal reached';

  if (!goalCompletedToday) {
    parts.push(
      goalType === 'minutes'
        ? `${goalRemaining} min remaining toward today’s goal.`
        : `${goalRemaining} topic${goalRemaining > 1 ? 's' : ''} remaining toward today’s goal.`
    );
  } else {
    parts.push('You completed today’s daily learning goal.');
  }

  if (srsDueCount > 0 && targetTopicTitle) {
    const retNote =
      targetRetentionPercent !== null ? ` (${targetRetentionPercent}% retention)` : '';
    parts.push(`Review next: "${targetTopicTitle}"${retNote}.`);
  } else if (targetTopicTitle) {
    parts.push(`Suggested topic: "${targetTopicTitle}".`);
  }

  if (streakAtRisk && streakDays > 0) {
    parts.push(`Keep your ${streakDays}-day streak alive today.`);
  }

  return { title, body: parts.join(' ') };
}

export function isReminderDueNow(params: {
  enabled: boolean;
  preferredTime: string;
  lastSentDateKey?: string | null;
  now?: Date;
}): boolean {
  if (!params.enabled) return false;
  const now = params.now ?? new Date();
  const todayKey = toLocalDateKey(now);
  if (params.lastSentDateKey === todayKey) {
    return false;
  }
  const cleanTime = sanitizeReminderTime(params.preferredTime);
  const [targetHour, targetMinute] = cleanTime.split(':').map(Number);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = targetHour * 60 + targetMinute;
  return currentMinutes >= targetMinutes;
}
