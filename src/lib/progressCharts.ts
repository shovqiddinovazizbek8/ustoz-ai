import { shiftDateKey, toLocalDateKey, type StreakState } from './streak';
import type { AppLanguage, BookRecord, LessonSession } from '../types';

export type ProgressWindowDays = 7 | 14 | 30;

export interface MasteryPoint {
  dateKey: string;
  label: string;
  mastery: number;
  dailyMastery: number | null;
  sessions: number;
}

export interface FrequencyPoint {
  dateKey: string;
  label: string;
  lessons: number;
  interactions: number;
  masteredCount: number;
}

export interface TopicStatusSlice {
  key: 'mastered' | 'inProgress' | 'notStarted';
  count: number;
  percentage: number;
}

export interface BookCompletionItem {
  bookId: string;
  shortTitle: string;
  fullTitle: string;
  mastered: number;
  inProgress: number;
  notStarted: number;
  total: number;
  completionRate: number;
  avgMastery: number;
}

export interface ProgressAnalytics {
  windowDays: ProgressWindowDays;
  hasActivity: boolean;
  summary: {
    averageMastery: number;
    totalSessions: number;
    totalInteractions: number;
    activeStudyDays: number;
    masteredTopics: number;
    inProgressTopics: number;
    totalTopics: number;
    topicCompletionRate: number;
  };
  masterySeries: MasteryPoint[];
  frequencySeries: FrequencyPoint[];
  topicBreakdown: TopicStatusSlice[];
  bookCompletions: BookCompletionItem[];
}

export function parseActivityDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'object') {
    const maybe = value as { toDate?: () => Date; seconds?: number };
    if (typeof maybe.toDate === 'function') {
      const d = maybe.toDate();
      return Number.isNaN(d.getTime()) ? null : d;
    }
    if (typeof maybe.seconds === 'number') {
      const d = new Date(maybe.seconds * 1000);
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  return null;
}

const MONTH_NAMES: Record<AppLanguage, readonly string[]> = {
  'uz-latn': ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  'uz-cyrl': ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function formatShortDateLabel(dateKey: string, language: AppLanguage): string {
  const [, m, d] = dateKey.split('-').map(Number);
  const months = MONTH_NAMES[language] || MONTH_NAMES.en;
  const monthLabel = months[(m - 1) % 12] || String(m);
  if (language === 'en') {
    return `${monthLabel} ${d}`;
  }
  return `${d}-${monthLabel}`;
}

function truncateTitle(title: string, maxLen = 22): string {
  const cleaned = title.replace(/\s*\(Sample Textbook\)/i, '').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildProgressAnalytics(params: {
  lessons: LessonSession[];
  books: BookRecord[];
  streak?: Partial<StreakState> | null;
  days?: ProgressWindowDays;
  passingScore?: number;
  language: AppLanguage;
  now?: Date;
}): ProgressAnalytics {
  const {
    lessons,
    books,
    streak,
    days = 14,
    passingScore: rawPassing = 95,
    language,
    now = new Date(),
  } = params;
  const passingScore = Math.max(50, Math.min(100, Math.round(rawPassing)));

  const todayKey = toLocalDateKey(now);
  const dateKeys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    dateKeys.push(shiftDateKey(todayKey, -i));
  }
  const dateKeySet = new Set(dateKeys);

  const dayLessonBuckets = new Map<
    string,
    { scores: number[]; lessonIds: Set<string>; interactions: number; masteredIds: Set<string> }
  >();
  for (const key of dateKeys) {
    dayLessonBuckets.set(key, {
      scores: [],
      lessonIds: new Set(),
      interactions: 0,
      masteredIds: new Set(),
    });
  }

  // Track baseline mastery before the window starts so cumulative line is smooth & honest
  let baselineScoresBeforeWindow: number[] = [];
  const windowStartKey = dateKeys[0];

  let totalInteractions = 0;

  for (const lesson of lessons) {
    const score = Math.max(0, Math.min(100, Math.round(lesson.masteryScore ?? 0)));
    const studentTurns = (lesson.messages || []).filter((m) => m.role === 'student').length;
    const messageCount = (lesson.messages || []).length;
    const interactionWeight = Math.max(studentTurns, messageCount > 0 ? 1 : 0);
    totalInteractions += interactionWeight;

    // Collect distinct dates this lesson was practiced from message timestamps + updatedAt/createdAt
    const lessonActiveDates = new Set<string>();
    for (const msg of lesson.messages || []) {
      const msgDate = parseActivityDate(msg.timestamp);
      if (msgDate) {
        const key = toLocalDateKey(msgDate);
        lessonActiveDates.add(key);
        const bucket = dayLessonBuckets.get(key);
        if (bucket && msg.role === 'student') {
          bucket.interactions += 1;
        }
      }
    }

    const updatedDate = parseActivityDate(lesson.updatedAt) || parseActivityDate(lesson.createdAt);
    const updatedKey = updatedDate ? toLocalDateKey(updatedDate) : null;
    if (updatedKey) {
      lessonActiveDates.add(updatedKey);
    }

    const activeSorted = Array.from(lessonActiveDates).sort();
    if (activeSorted.length === 0) {
      // Fallback: if a lesson has a score/messages without valid timestamp, place on today
      if (score > 0 || messageCount > 0) {
        const todayBucket = dayLessonBuckets.get(todayKey);
        if (todayBucket) {
          todayBucket.lessonIds.add(lesson.lessonId);
          todayBucket.scores.push(score);
          if (studentTurns === 0 && messageCount > 0) {
            todayBucket.interactions += 1;
          }
          if (score >= passingScore) {
            todayBucket.masteredIds.add(lesson.topicId);
          }
        }
      }
      continue;
    }

    for (const key of activeSorted) {
      if (key < windowStartKey) {
        baselineScoresBeforeWindow.push(score);
      }
      const bucket = dayLessonBuckets.get(key);
      if (!bucket) continue;

      bucket.lessonIds.add(lesson.lessonId);
      // Attribute full score on the latest session day, and progressive fraction on earlier message days
      if (key === updatedKey || activeSorted.length === 1) {
        bucket.scores.push(score);
        if (score >= passingScore) {
          bucket.masteredIds.add(lesson.topicId);
        }
      } else {
        const idx = activeSorted.indexOf(key);
        const ratio = (idx + 1) / activeSorted.length;
        bucket.scores.push(Math.round(score * ratio));
      }

      if (bucket.interactions === 0 && (messageCount > 0 || score > 0)) {
        bucket.interactions += 1;
      }
    }
  }

  // Merge streak history dates so mastery days recorded in user streak always show up
  for (const dateKey of streak?.streakHistoryDates || []) {
    if (!dateKeySet.has(dateKey)) continue;
    const bucket = dayLessonBuckets.get(dateKey);
    if (bucket) {
      if (bucket.masteredIds.size === 0) {
        bucket.masteredIds.add(`streak_${dateKey}`);
      }
      if (bucket.lessonIds.size === 0) {
        bucket.lessonIds.add(`streak_lesson_${dateKey}`);
      }
      if (bucket.interactions === 0) {
        bucket.interactions = 1;
      }
      if (bucket.scores.length === 0) {
        bucket.scores.push(passingScore);
      }
    }
  }

  let rollingMastery =
    baselineScoresBeforeWindow.length > 0
      ? Math.round(
          baselineScoresBeforeWindow.reduce((sum, val) => sum + val, 0) /
            baselineScoresBeforeWindow.length
        )
      : 0;

  const masterySeries: MasteryPoint[] = [];
  const frequencySeries: FrequencyPoint[] = [];
  let activeStudyDays = 0;

  for (const key of dateKeys) {
    const bucket = dayLessonBuckets.get(key)!;
    const label = formatShortDateLabel(key, language);
    const hasDayData = bucket.scores.length > 0;
    const dailyMastery = hasDayData
      ? Math.round(bucket.scores.reduce((sum, v) => sum + v, 0) / bucket.scores.length)
      : null;

    if (dailyMastery !== null) {
      rollingMastery = dailyMastery;
    }

    if (bucket.lessonIds.size > 0 || bucket.interactions > 0) {
      activeStudyDays += 1;
    }

    masterySeries.push({
      dateKey: key,
      label,
      mastery: rollingMastery,
      dailyMastery,
      sessions: bucket.lessonIds.size,
    });

    frequencySeries.push({
      dateKey: key,
      label,
      lessons: bucket.lessonIds.size,
      interactions: bucket.interactions,
      masteredCount: bucket.masteredIds.size,
    });
  }

  // Topic completion rates computed over user's personal/started books (ignore untouched 118 catalog items)
  const startedBookIds = new Set(lessons.map((l) => l.bookId));
  const trackedBooks = books.filter(
    (b) => b.ownerId !== 'school_catalog' || startedBookIds.has(b.bookId)
  );

  // Build highest mastery observed per (bookId, topicId)
  const topicMasteryLookup = new Map<string, number>();
  for (const lesson of lessons) {
    const composite = `${lesson.bookId}::${lesson.topicId}`;
    const prev = topicMasteryLookup.get(composite) ?? 0;
    topicMasteryLookup.set(composite, Math.max(prev, Math.round(lesson.masteryScore ?? 0)));
  }

  let masteredTopics = 0;
  let inProgressTopics = 0;
  let notStartedTopics = 0;
  const bookCompletions: BookCompletionItem[] = [];

  for (const book of trackedBooks) {
    const topics = (book.chapters || []).flatMap((ch) => ch.topics || []);
    if (topics.length === 0) continue;

    let bookMastered = 0;
    let bookInProgress = 0;
    let bookNotStarted = 0;
    let scoreSum = 0;

    for (const topic of topics) {
      const score = topicMasteryLookup.get(`${book.bookId}::${topic.topicId}`) ?? 0;
      scoreSum += score;
      if (score >= passingScore) {
        bookMastered += 1;
      } else if (score > 0) {
        bookInProgress += 1;
      } else {
        bookNotStarted += 1;
      }
    }

    masteredTopics += bookMastered;
    inProgressTopics += bookInProgress;
    notStartedTopics += bookNotStarted;

    const total = topics.length;
    bookCompletions.push({
      bookId: book.bookId,
      shortTitle: truncateTitle(book.title),
      fullTitle: book.title,
      mastered: bookMastered,
      inProgress: bookInProgress,
      notStarted: bookNotStarted,
      total,
      completionRate: Math.round((bookMastered / total) * 100),
      avgMastery: Math.round(scoreSum / total),
    });
  }

  // Include orphan lessons whose book might not be in trackedBooks
  const trackedTopicKeys = new Set<string>();
  for (const book of trackedBooks) {
    for (const ch of book.chapters || []) {
      for (const tp of ch.topics || []) {
        trackedTopicKeys.add(`${book.bookId}::${tp.topicId}`);
      }
    }
  }
  for (const [key, score] of topicMasteryLookup.entries()) {
    if (trackedTopicKeys.has(key)) continue;
    if (score >= passingScore) masteredTopics += 1;
    else if (score > 0) inProgressTopics += 1;
    else notStartedTopics += 1;
  }

  const totalTopics = masteredTopics + inProgressTopics + notStartedTopics;
  const topicCompletionRate =
    totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

  const averageMastery =
    lessons.length > 0
      ? Math.round(
          lessons.reduce((sum, l) => sum + Math.max(0, Math.min(100, l.masteryScore ?? 0)), 0) /
            lessons.length
        )
      : 0;

  const topicBreakdown: TopicStatusSlice[] = [
    {
      key: 'mastered',
      count: masteredTopics,
      percentage: totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0,
    },
    {
      key: 'inProgress',
      count: inProgressTopics,
      percentage: totalTopics > 0 ? Math.round((inProgressTopics / totalTopics) * 100) : 0,
    },
    {
      key: 'notStarted',
      count: notStartedTopics,
      percentage: totalTopics > 0 ? Math.round((notStartedTopics / totalTopics) * 100) : 0,
    },
  ];

  const hasActivity =
    lessons.length > 0 || (streak?.streakHistoryDates?.length ?? 0) > 0;

  return {
    windowDays: days,
    hasActivity,
    summary: {
      averageMastery,
      totalSessions: lessons.length,
      totalInteractions,
      activeStudyDays,
      masteredTopics,
      inProgressTopics,
      totalTopics,
      topicCompletionRate,
    },
    masterySeries,
    frequencySeries,
    topicBreakdown,
    bookCompletions: bookCompletions.slice(0, 6),
  };
}
