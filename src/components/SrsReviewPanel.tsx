import React, { useMemo, useState } from 'react';
import { ArrowRight, BrainCircuit, Check, Clock } from 'lucide-react';
import {
  buildSrsSchedule,
  loadSrsOverrides,
  saveSrsReviewSnooze,
  type SrsManualOverride,
  type SrsTopicRecommendation,
} from '../lib/spacedRepetition';
import type { TranslationDictionary } from '../lib/i18n';
import type { BookRecord, LessonSession } from '../types';

interface SrsReviewPanelProps {
  variant: 'home' | 'lessons';
  lessons: LessonSession[];
  books: BookRecord[];
  activeBookId?: string | null;
  activeTopicId?: string | null;
  passingScore?: number;
  onSelectTopic: (bookId: string, topicId: string) => void;
  t: TranslationDictionary;
}

export const SrsReviewPanel: React.FC<SrsReviewPanelProps> = ({
  variant,
  lessons,
  books,
  activeBookId,
  activeTopicId,
  passingScore = 95,
  onSelectTopic,
  t,
}) => {
  const [overrides, setOverrides] = useState<Record<string, SrsManualOverride>>(() =>
    loadSrsOverrides()
  );

  const schedule = useMemo(
    () => buildSrsSchedule({ lessons, books, overrides, passingScore }),
    [lessons, books, overrides, passingScore]
  );

  const displayItems: SrsTopicRecommendation[] = useMemo(() => {
    const maxCount = variant === 'home' ? 4 : 3;
    if (schedule.dueItems.length > 0) {
      return schedule.dueItems.slice(0, maxCount);
    }
    return schedule.upcomingItems.slice(0, maxCount);
  }, [schedule, variant]);

  const reasonLabel = (item: SrsTopicRecommendation) => {
    switch (item.reason) {
      case 'low_mastery':
        return t.srsReasonLowMastery;
      case 'weak_skills':
        return t.srsReasonWeakSkills;
      case 'overdue_retention':
        return t.srsReasonRetention;
      case 'scheduled_review':
      default:
        return t.srsReasonScheduled;
    }
  };

  const statusBadge = (item: SrsTopicRecommendation) => {
    if (item.status === 'overdue') {
      return `${item.overdueDays}${t.srsDaysSuffix} · ${t.srsOverdueLabel}`;
    }
    if (item.status === 'due_today') {
      return t.srsStatusDueToday;
    }
    return `${t.srsUpcomingBadge} · ${item.daysUntilDue}${t.srsDaysSuffix}`;
  };

  const handleMarkReviewed = (item: SrsTopicRecommendation) => {
    const nextInterval = Math.max(2, Math.round(item.intervalDays * item.easeFactor));
    const updated = saveSrsReviewSnooze(item.bookId, item.topicId, nextInterval);
    setOverrides(updated);
  };

  const showingDue = schedule.dueItems.length > 0;

  return (
    <section
      data-testid={`srs-review-panel-${variant}`}
      aria-label={t.srsTitle}
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.srsTitle}
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.srsSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums shrink-0">
          <span className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300">
            {t.srsDueTodayLabel}:{' '}
            <strong className="text-blue-600 dark:text-blue-400">{schedule.dueTodayCount}</strong>
          </span>
          {schedule.overdueCount > 0 && (
            <span className="px-2.5 py-1 rounded-md border border-amber-300/60 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300">
              {t.srsOverdueLabel}: <strong>{schedule.overdueCount}</strong>
            </span>
          )}
          {schedule.allItems.length > 0 && (
            <span className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300">
              {t.srsAvgRetentionLabel}: <strong>{schedule.averageRetention}%</strong>
            </span>
          )}
        </div>
      </div>

      {displayItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 p-4 text-center space-y-1">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.srsEmptyTitle}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.srsEmptyBody}</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-3 ${
            variant === 'home' ? 'md:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {displayItems.map((item) => {
            const isCurrentTopic =
              Boolean(activeTopicId) &&
              item.topicId === activeTopicId &&
              (!activeBookId || item.bookId === activeBookId);

            const statusColorClass =
              item.status === 'overdue'
                ? 'text-amber-700 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30'
                : item.status === 'due_today'
                  ? 'text-blue-700 dark:text-blue-300 border-blue-300/70 dark:border-blue-700/70 bg-blue-50/70 dark:bg-blue-950/30'
                  : 'text-emerald-700 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/30';

            return (
              <div
                key={`${item.bookId}::${item.topicId}`}
                data-testid={`srs-card-${item.topicId}`}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  isCurrentTopic
                    ? 'border-blue-600 dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                        {item.bookTitle}
                      </p>
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-white line-clamp-1">
                        {item.topicTitle}
                      </h3>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 ${statusColorClass}`}
                    >
                      {statusBadge(item)}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                    {item.weakSkills.length > 0
                      ? `${reasonLabel(item)}: ${item.weakSkills[0]}`
                      : reasonLabel(item)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    <span>
                      {t.masteryTitle.split(' ')[0]}:{' '}
                      <strong className="text-zinc-900 dark:text-zinc-100">
                        {item.masteryScore}%
                      </strong>
                    </span>
                    <span>
                      {t.srsRetentionLabel}:{' '}
                      <strong className="text-zinc-900 dark:text-zinc-100">
                        {item.retentionPercent}%
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {t.srsIntervalLabel}: {item.intervalDays}
                      {t.srsDaysSuffix}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
                  {isCurrentTopic ? (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {t.srsActiveTopicBadge}
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid={`srs-review-btn-${item.topicId}`}
                      onClick={() => onSelectTopic(item.bookId, item.topicId)}
                      className="min-h-[32px] px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{t.srsReviewNowBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {showingDue && (
                    <button
                      type="button"
                      data-testid={`srs-done-btn-${item.topicId}`}
                      onClick={() => handleMarkReviewed(item)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Check className="w-3 h-3" />
                      <span>{t.srsSnoozeBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
