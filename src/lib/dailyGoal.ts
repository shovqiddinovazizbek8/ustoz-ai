import { parseActivityDate } from './progressCharts';
import { shiftDateKey, toLocalDateKey, type StreakState } from './streak';
import type { AppLanguage, DailyGoalType, DailyLearningGoal, LessonSession } from '../types';

export const DEFAULT_DAILY_GOAL: DailyLearningGoal = {
  type: 'minutes',
  target: 30,
};

const GOAL_STORAGE_KEY = 'ustoz_daily_goal_v1';
const STUDY_SECONDS_PREFIX = 'ustoz_study_seconds_';

export function sanitizeDailyGoal(input?: Partial<DailyLearningGoal> | null): DailyLearningGoal {
  const type: DailyGoalType = input?.type === 'topics' ? 'topics' : 'minutes';
  const rawTarget = Number(input?.target);
  const fallback = type === 'topics' ? 2 : 30;
  if (!Number.isFinite(rawTarget)) {
    return { type, target: fallback };
  }
  const maxVal = type === 'topics' ? 20 : 300;
  const minVal = 1;
  return {
    type,
    target: Math.max(minVal, Math.min(maxVal, Math.round(rawTarget))),
  };
}

export function loadDailyGoal(): DailyLearningGoal {
  try {
    const raw = localStorage.getItem(GOAL_STORAGE_KEY);
    if (!raw) return DEFAULT_DAILY_GOAL;
    const parsed = JSON.parse(raw) as Partial<DailyLearningGoal>;
    return sanitizeDailyGoal(parsed);
  } catch {
    return DEFAULT_DAILY_GOAL;
  }
}

export function saveDailyGoalLocal(goal: DailyLearningGoal): DailyLearningGoal {
  const clean = sanitizeDailyGoal(goal);
  try {
    localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function loadTodayStudyMinutes(now = new Date()): number {
  const key = `${STUDY_SECONDS_PREFIX}${toLocalDateKey(now)}`;
  try {
    const raw = Number(localStorage.getItem(key) || 0);
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.round(raw / 60);
  } catch {
    return 0;
  }
}

export function addTodayStudySeconds(seconds: number, now = new Date()): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return loadTodayStudyMinutes(now);
  const key = `${STUDY_SECONDS_PREFIX}${toLocalDateKey(now)}`;
  try {
    const prev = Number(localStorage.getItem(key) || 0);
    const next = Math.max(0, (Number.isFinite(prev) ? prev : 0) + Math.round(seconds));
    localStorage.setItem(key, String(next));
    return Math.round(next / 60);
  } catch {
    return 0;
  }
}

const MONTH_NAMES: Record<AppLanguage, readonly string[]> = {
  'uz-latn': ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  'uz-cyrl': ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function formatDateLabel(dateKey: string, language: AppLanguage): string {
  const [, m, d] = dateKey.split('-').map(Number);
  const months = MONTH_NAMES[language] || MONTH_NAMES.en;
  const month = months[(m - 1) % 12] || String(m);
  return language === 'en' ? `${month} ${d}` : `${d}-${month}`;
}

export interface DailyGoalDayPoint {
  dateKey: string;
  label: string;
  value: number;
  target: number;
  met: boolean;
}

export interface DailyGoalProgress {
  goal: DailyLearningGoal;
  todayValue: number;
  target: number;
  percent: number;
  remaining: number;
  completedToday: boolean;
  daysGoalMet: number;
  series: DailyGoalDayPoint[];
}

export function buildDailyGoalProgress(params: {
  goal: DailyLearningGoal;
  lessons: LessonSession[];
  streak?: Partial<StreakState> | null;
  todayTrackedMinutes?: number;
  passingScore?: number;
  days?: number;
  language: AppLanguage;
  now?: Date;
}): DailyGoalProgress {
  const {
    lessons,
    streak,
    todayTrackedMinutes = 0,
    passingScore = 95,
    days = 14,
    language,
    now = new Date(),
  } = params;
  const goal = sanitizeDailyGoal(params.goal);
  const todayKey = toLocalDateKey(now);

  const dateKeys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    dateKeys.push(shiftDateKey(todayKey, -i));
  }

  const buckets = new Map<
    string,
    { estimatedMinutes: number; completedTopics: Set<string>; practicedTopics: Set<string> }
  >();
  for (const key of dateKeys) {
    buckets.set(key, {
      estimatedMinutes: 0,
      completedTopics: new Set(),
      practicedTopics: new Set(),
    });
  }

  for (const lesson of lessons) {
    const score = Math.round(lesson.masteryScore ?? 0);
    const messages = lesson.messages || [];
    const activeDates = new Set<string>();

    for (const msg of messages) {
      const d = parseActivityDate(msg.timestamp);
      if (!d) continue;
      const key = toLocalDateKey(d);
      activeDates.add(key);
      const b = buckets.get(key);
      if (b) {
        b.practicedTopics.add(`${lesson.bookId}::${lesson.topicId}`);
        // Count ~3 mins per student answer, ~1.5 mins per tutor turn
        b.estimatedMinutes += msg.role === 'student' ? 3 : 2;
      }
    }

    const updated = parseActivityDate(lesson.updatedAt) || parseActivityDate(lesson.createdAt);
    const updatedKey = updated ? toLocalDateKey(updated) : null;
    if (updatedKey) {
      activeDates.add(updatedKey);
      const b = buckets.get(updatedKey);
      if (b) {
        b.practicedTopics.add(`${lesson.bookId}::${lesson.topicId}`);
        if (score >= passingScore) {
          b.completedTopics.add(`${lesson.bookId}::${lesson.topicId}`);
        }
        if (b.estimatedMinutes === 0 && (score > 0 || messages.length > 0)) {
          b.estimatedMinutes += 5;
        }
      }
    } else if (score > 0 || messages.length > 0) {
      const b = buckets.get(todayKey);
      if (b) {
        b.practicedTopics.add(`${lesson.bookId}::${lesson.topicId}`);
        if (score >= passingScore) {
          b.completedTopics.add(`${lesson.bookId}::${lesson.topicId}`);
        }
        if (b.estimatedMinutes === 0) {
          b.estimatedMinutes += 5;
        }
      }
    }
  }

  // Ensure streak dates contribute at least 1 completed topic and baseline study time
  for (const dateKey of streak?.streakHistoryDates || []) {
    const b = buckets.get(dateKey);
    if (b) {
      if (b.completedTopics.size === 0) {
        b.completedTopics.add(`streak::${dateKey}`);
      }
      if (b.estimatedMinutes === 0) {
        b.estimatedMinutes = 15;
      }
    }
  }

  const todayBucket = buckets.get(todayKey);
  if (todayBucket && todayTrackedMinutes > 0) {
    todayBucket.estimatedMinutes = Math.max(todayBucket.estimatedMinutes, Math.round(todayTrackedMinutes));
  }

  const series: DailyGoalDayPoint[] = [];
  let daysGoalMet = 0;

  for (const key of dateKeys) {
    const b = buckets.get(key)!;
    const value =
      goal.type === 'topics' ? b.completedTopics.size : Math.round(b.estimatedMinutes);
    const met = value >= goal.target;
    if (met) daysGoalMet += 1;
    series.push({
      dateKey: key,
      label: formatDateLabel(key, language),
      value,
      target: goal.target,
      met,
    });
  }

  const todayPoint = series[series.length - 1];
  const todayValue = todayPoint ? todayPoint.value : 0;
  const percent =
    goal.target > 0 ? Math.min(100, Math.round((todayValue / goal.target) * 100)) : 0;
  const remaining = Math.max(0, goal.target - todayValue);
  const completedToday = todayValue >= goal.target;

  return {
    goal,
    todayValue,
    target: goal.target,
    percent,
    remaining,
    completedToday,
    daysGoalMet,
    series,
  };
}
