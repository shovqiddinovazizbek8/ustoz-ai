import { parseActivityDate } from './progressCharts';
import { shiftDateKey, toLocalDateKey } from './streak';
import type { BookRecord, BookTopic, LessonSession } from '../types';

export type SrsReviewStatus = 'overdue' | 'due_today' | 'upcoming';

export type SrsReviewReason =
  | 'low_mastery'
  | 'weak_skills'
  | 'overdue_retention'
  | 'scheduled_review';

export interface SrsTopicRecommendation {
  lessonId: string;
  bookId: string;
  bookTitle: string;
  topicId: string;
  topicTitle: string;
  masteryScore: number;
  retentionPercent: number;
  easeFactor: number;
  repetitions: number;
  intervalDays: number;
  lastReviewedDateKey: string;
  nextReviewDateKey: string;
  overdueDays: number;
  daysUntilDue: number;
  status: SrsReviewStatus;
  reason: SrsReviewReason;
  weakSkills: string[];
  priorityScore: number;
}

export interface SrsScheduleSummary {
  dueTodayCount: number;
  overdueCount: number;
  upcomingCount: number;
  averageRetention: number;
  dueItems: SrsTopicRecommendation[];
  upcomingItems: SrsTopicRecommendation[];
  allItems: SrsTopicRecommendation[];
}

export interface SrsManualOverride {
  lastReviewedDateKey: string;
  intervalDays: number;
  easeFactorDelta?: number;
}

const SRS_OVERRIDE_STORAGE_KEY = 'ustoz_srs_overrides_v1';

export function loadSrsOverrides(): Record<string, SrsManualOverride> {
  try {
    const raw = localStorage.getItem(SRS_OVERRIDE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SrsManualOverride>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSrsReviewSnooze(
  bookId: string,
  topicId: string,
  intervalDays: number,
  now = new Date()
): Record<string, SrsManualOverride> {
  const current = loadSrsOverrides();
  const key = `${bookId}::${topicId}`;
  const cleanDays = Math.max(1, Math.min(90, Math.round(intervalDays)));
  const updated: Record<string, SrsManualOverride> = {
    ...current,
    [key]: {
      lastReviewedDateKey: toLocalDateKey(now),
      intervalDays: cleanDays,
    },
  };
  try {
    localStorage.setItem(SRS_OVERRIDE_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}

function diffDateKeys(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}

/**
 * Maps Ustoz AI's 0-100 mastery score + mistake/avoidance telemetry to an SM-2 quality score (0..5).
 */
export function computeSm2Quality(
  lesson: Pick<LessonSession, 'masteryScore' | 'mistakeCount' | 'avoidanceCount' | 'weakSkills'>,
  passingScore = 95
): number {
  const score = Math.max(0, Math.min(100, Math.round(lesson.masteryScore ?? 0)));
  let q = 0;
  if (score >= passingScore) {
    q = (lesson.mistakeCount ?? 0) >= 3 ? 4 : 5;
  } else if (score >= Math.max(60, passingScore - 15)) {
    q = 4;
  } else if (score >= 60) {
    q = 3;
  } else if (score >= 35) {
    q = 2;
  } else if (score > 0) {
    q = 1;
  }

  if ((lesson.avoidanceCount ?? 0) >= 2) {
    q = Math.max(0, q - 1);
  }
  if ((lesson.weakSkills?.length ?? 0) >= 3 && q > 3) {
    q = 3;
  }
  return q;
}

/**
 * Calculates SM-2 ease factor, repetition streak, and review interval in days.
 */
export function computeSm2Schedule(params: {
  quality: number;
  distinctStudyDays: number;
  masteryScore: number;
  weakSkillsCount: number;
  passingScore?: number;
}): { easeFactor: number; repetitions: number; intervalDays: number } {
  const q = Math.max(0, Math.min(5, Math.round(params.quality)));
  const reps = Math.max(1, Math.round(params.distinctStudyDays));
  const mastery = Math.max(0, Math.min(100, params.masteryScore));
  const passingScore = params.passingScore ?? 95;

  let ef = 2.5;
  for (let i = 0; i < reps; i += 1) {
    const stepQuality = i < reps - 1 ? Math.max(3, q - 1) : q;
    ef = ef + (0.1 - (5 - stepQuality) * (0.08 + (5 - stepQuality) * 0.02));
    ef = Math.max(1.3, Math.min(2.8, ef));
  }

  let intervalDays = 1;
  if (q < 3 || mastery < 60) {
    intervalDays = 1;
  } else if (q === 3) {
    // Fragile pass (60-79%): reinforce after 1 day on first pass, or 2 days after multiple passes
    intervalDays = reps >= 3 && params.weakSkillsCount === 0 ? 2 : 1;
  } else if (reps === 1) {
    intervalDays = mastery >= passingScore ? 3 : 2;
  } else if (reps === 2) {
    intervalDays = mastery >= passingScore ? Math.max(2, Math.round(ef * 0.8)) : 2;
  } else {
    let prev = mastery >= passingScore ? 3 : 2;
    for (let r = 3; r <= reps; r += 1) {
      prev = Math.round(prev * ef);
    }
    intervalDays = Math.max(2, Math.min(90, prev));
  }

  if (params.weakSkillsCount > 0 && intervalDays > 3) {
    intervalDays = Math.max(1, Math.round(intervalDays * 0.6));
  }

  return {
    easeFactor: Math.round(ef * 100) / 100,
    repetitions: q < 3 ? 0 : reps,
    intervalDays,
  };
}

export function estimateRetentionPercent(params: {
  daysSinceLastStudy: number;
  intervalDays: number;
  masteryScore: number;
}): number {
  const elapsed = Math.max(0, params.daysSinceLastStudy);
  const mastery = Math.max(0, Math.min(100, params.masteryScore));
  if (elapsed === 0) {
    return Math.max(mastery, Math.min(100, Math.round(mastery * 0.9 + 10)));
  }
  const stability = Math.max(1.2, params.intervalDays * 1.35 * (0.55 + 0.45 * (mastery / 100)));
  const decay = Math.exp(-elapsed / stability);
  const baseline = Math.max(25, mastery * 0.98 + 2);
  return Math.max(5, Math.min(100, Math.round(baseline * decay)));
}

function resolveBookTopicMeta(
  books: BookRecord[],
  lesson: LessonSession
): { bookTitle: string; topicTitle: string } {
  const matchedBook = books.find(
    (b) =>
      b.bookId === lesson.bookId ||
      b.bookId.endsWith(`_${lesson.bookId}`) ||
      lesson.bookId.endsWith(`_${b.bookId}`)
  );

  let matchedTopic: BookTopic | undefined;
  if (matchedBook) {
    for (const ch of matchedBook.chapters || []) {
      const found = (ch.topics || []).find((tp) => tp.topicId === lesson.topicId);
      if (found) {
        matchedTopic = found;
        break;
      }
    }
  }

  return {
    bookTitle: matchedBook?.title || lesson.bookId,
    topicTitle: matchedTopic?.title || lesson.topicTitle || lesson.topicId,
  };
}

export function buildSrsSchedule(params: {
  lessons: LessonSession[];
  books: BookRecord[];
  overrides?: Record<string, SrsManualOverride>;
  passingScore?: number;
  now?: Date;
}): SrsScheduleSummary {
  const { lessons, books, overrides = {}, passingScore = 95, now = new Date() } = params;
  const todayKey = toLocalDateKey(now);

  // Deduplicate lessons by bookId::topicId keeping the most active/recent record
  const deduped = new Map<string, LessonSession>();
  for (const lesson of lessons) {
    const score = Math.round(lesson.masteryScore ?? 0);
    const hasActivity = score > 0 || (lesson.messages?.length ?? 0) > 0;
    if (!hasActivity) continue;

    const key = `${lesson.bookId}::${lesson.topicId}`;
    const existing = deduped.get(key);
    if (!existing) {
      deduped.set(key, lesson);
      continue;
    }
    const existingDate =
      parseActivityDate(existing.updatedAt) || parseActivityDate(existing.createdAt);
    const nextDate =
      parseActivityDate(lesson.updatedAt) || parseActivityDate(lesson.createdAt);
    if ((nextDate?.getTime() || 0) >= (existingDate?.getTime() || 0)) {
      deduped.set(key, lesson);
    }
  }

  const recommendations: SrsTopicRecommendation[] = [];

  for (const [pairKey, lesson] of deduped.entries()) {
    const studyDateKeys = new Set<string>();
    let latestDate: Date | null = null;

    for (const msg of lesson.messages || []) {
      const d = parseActivityDate(msg.timestamp);
      if (!d) continue;
      studyDateKeys.add(toLocalDateKey(d));
      if (!latestDate || d.getTime() > latestDate.getTime()) {
        latestDate = d;
      }
    }

    const updatedDate =
      parseActivityDate(lesson.updatedAt) || parseActivityDate(lesson.createdAt);
    if (updatedDate) {
      studyDateKeys.add(toLocalDateKey(updatedDate));
      if (!latestDate || updatedDate.getTime() > latestDate.getTime()) {
        latestDate = updatedDate;
      }
    }

    let lastReviewedDateKey = latestDate ? toLocalDateKey(latestDate) : todayKey;
    const masteryScore = Math.max(0, Math.min(100, Math.round(lesson.masteryScore ?? 0)));
    const weakSkills = lesson.weakSkills || [];
    const quality = computeSm2Quality(lesson, passingScore);
    const sm2 = computeSm2Schedule({
      quality,
      distinctStudyDays: Math.max(1, studyDateKeys.size),
      masteryScore,
      weakSkillsCount: weakSkills.length,
      passingScore,
    });

    const override = overrides[pairKey];
    let intervalDays = sm2.intervalDays;
    if (override && diffDateKeys(lastReviewedDateKey, override.lastReviewedDateKey) >= 0) {
      lastReviewedDateKey = override.lastReviewedDateKey;
      intervalDays = Math.max(1, override.intervalDays);
    }

    const nextReviewDateKey = shiftDateKey(lastReviewedDateKey, intervalDays);
    const deltaFromDue = diffDateKeys(nextReviewDateKey, todayKey);
    const overdueDays = Math.max(0, deltaFromDue);
    const daysUntilDue = Math.max(0, -deltaFromDue);

    let status: SrsReviewStatus = 'upcoming';
    if (deltaFromDue > 0) {
      status = 'overdue';
    } else if (deltaFromDue === 0) {
      status = 'due_today';
    }

    const daysSinceLastStudy = Math.max(0, diffDateKeys(lastReviewedDateKey, todayKey));
    const retentionPercent = estimateRetentionPercent({
      daysSinceLastStudy,
      intervalDays,
      masteryScore,
    });

    let reason: SrsReviewReason = 'scheduled_review';
    if (masteryScore < 80) {
      reason = 'low_mastery';
    } else if (weakSkills.length > 0) {
      reason = 'weak_skills';
    } else if (status === 'overdue' || retentionPercent < 85) {
      reason = 'overdue_retention';
    }

    const statusWeight = status === 'overdue' ? 200 : status === 'due_today' ? 120 : 0;
    const priorityScore = Math.round(
      statusWeight +
        overdueDays * 25 +
        (100 - masteryScore) * 0.7 +
        (100 - retentionPercent) * 0.4 +
        weakSkills.length * 8 +
        (lesson.mistakeCount ?? 0) * 3 -
        daysUntilDue * 4
    );

    const { bookTitle, topicTitle } = resolveBookTopicMeta(books, lesson);

    recommendations.push({
      lessonId: lesson.lessonId,
      bookId: lesson.bookId,
      bookTitle,
      topicId: lesson.topicId,
      topicTitle,
      masteryScore,
      retentionPercent,
      easeFactor: sm2.easeFactor,
      repetitions: sm2.repetitions,
      intervalDays,
      lastReviewedDateKey,
      nextReviewDateKey,
      overdueDays,
      daysUntilDue,
      status,
      reason,
      weakSkills,
      priorityScore,
    });
  }

  recommendations.sort((a, b) => b.priorityScore - a.priorityScore);

  const dueItems = recommendations.filter(
    (item) => item.status === 'overdue' || item.status === 'due_today'
  );
  const upcomingItems = recommendations
    .filter((item) => item.status === 'upcoming')
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue || b.priorityScore - a.priorityScore);

  const overdueCount = recommendations.filter((r) => r.status === 'overdue').length;
  const dueTodayCount = dueItems.length;
  const averageRetention =
    recommendations.length > 0
      ? Math.round(
          recommendations.reduce((sum, item) => sum + item.retentionPercent, 0) /
            recommendations.length
        )
      : 0;

  return {
    dueTodayCount,
    overdueCount,
    upcomingCount: upcomingItems.length,
    averageRetention,
    dueItems,
    upcomingItems,
    allItems: recommendations,
  };
}
