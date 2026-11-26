import type { AppLanguage } from '../types';

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastMasteryDate: string | null;
  streakHistoryDates: string[];
}

export interface StreakDayItem {
  dateKey: string;
  label: string;
  completed: boolean;
  isToday: boolean;
}

export interface EffectiveStreakStatus {
  displayStreak: number;
  longestStreak: number;
  completedToday: boolean;
  atRisk: boolean;
  lastMasteryDate: string | null;
  last7Days: StreakDayItem[];
}

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && DATE_KEY_PATTERN.test(value);
}

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  if (!isValidDateKey(dateKey)) {
    return toLocalDateKey(new Date());
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  const utc = Date.UTC(y, m - 1, d + deltaDays);
  const shifted = new Date(utc);
  const ny = shifted.getUTCFullYear();
  const nm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(shifted.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function normalizeStreakState(input?: Partial<StreakState> | null): StreakState {
  const current = Math.max(0, Math.floor(Number(input?.currentStreak) || 0));
  const longest = Math.max(current, Math.floor(Number(input?.longestStreak) || 0));
  const lastMasteryDate = isValidDateKey(input?.lastMasteryDate) ? input.lastMasteryDate : null;
  const rawHistory = Array.isArray(input?.streakHistoryDates) ? input.streakHistoryDates : [];
  const uniqueSorted = Array.from(new Set(rawHistory.filter(isValidDateKey))).sort();
  return {
    currentStreak: current,
    longestStreak: longest,
    lastMasteryDate,
    streakHistoryDates: uniqueSorted.slice(-14),
  };
}

export function recordMasteryCompletion(
  currentState: Partial<StreakState> | null | undefined,
  todayKey: string = toLocalDateKey()
): StreakState {
  const normalized = normalizeStreakState(currentState);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  if (normalized.lastMasteryDate === todayKey) {
    const history = Array.from(
      new Set([...normalized.streakHistoryDates, todayKey])
    )
      .sort()
      .slice(-14);
    const current = Math.max(1, normalized.currentStreak);
    return {
      currentStreak: current,
      longestStreak: Math.max(normalized.longestStreak, current),
      lastMasteryDate: todayKey,
      streakHistoryDates: history,
    };
  }

  const nextCurrent =
    normalized.lastMasteryDate === yesterdayKey
      ? Math.max(1, normalized.currentStreak) + 1
      : 1;
  const nextLongest = Math.max(normalized.longestStreak, nextCurrent);
  const nextHistory = Array.from(
    new Set([...normalized.streakHistoryDates, todayKey])
  )
    .sort()
    .slice(-14);

  return {
    currentStreak: nextCurrent,
    longestStreak: nextLongest,
    lastMasteryDate: todayKey,
    streakHistoryDates: nextHistory,
  };
}

const WEEKDAY_LABELS: Record<AppLanguage, string[]> = {
  en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  'uz-latn': ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'],
  'uz-cyrl': ['Як', 'Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
};

export function getEffectiveStreakStatus(
  state: Partial<StreakState> | null | undefined,
  todayKey: string = toLocalDateKey(),
  language: AppLanguage = 'en'
): EffectiveStreakStatus {
  const normalized = normalizeStreakState(state);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  const completedToday = normalized.lastMasteryDate === todayKey;
  const completedYesterday = normalized.lastMasteryDate === yesterdayKey;
  const isAlive = completedToday || completedYesterday;

  const displayStreak = isAlive ? normalized.currentStreak : 0;
  const atRisk = !completedToday && completedYesterday && displayStreak > 0;

  const historySet = new Set(normalized.streakHistoryDates);
  if (normalized.lastMasteryDate) {
    historySet.add(normalized.lastMasteryDate);
  }

  const labels = WEEKDAY_LABELS[language] ?? WEEKDAY_LABELS.en;
  const last7Days: StreakDayItem[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const key = shiftDateKey(todayKey, offset);
    const [y, m, d] = key.split('-').map(Number);
    const dayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    last7Days.push({
      dateKey: key,
      label: labels[dayIdx] ?? '',
      completed: historySet.has(key),
      isToday: offset === 0,
    });
  }

  return {
    displayStreak,
    longestStreak: normalized.longestStreak,
    completedToday,
    atRisk,
    lastMasteryDate: normalized.lastMasteryDate,
    last7Days,
  };
}
