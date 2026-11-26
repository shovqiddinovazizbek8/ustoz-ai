import React from 'react';
import { Check, Flame } from 'lucide-react';
import { getEffectiveStreakStatus, type StreakState } from '../lib/streak';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage } from '../types';

interface StreakCardProps {
  streak: Partial<StreakState> | null | undefined;
  language: AppLanguage;
  passingScore?: number;
  t: TranslationDictionary;
  compact?: boolean;
}

export const StreakCard: React.FC<StreakCardProps> = ({
  streak,
  language,
  passingScore = 95,
  t,
  compact = false,
}) => {
  const status = getEffectiveStreakStatus(streak, undefined, language);

  const hintText = (status.completedToday
    ? t.streakCompletedToday
    : status.atRisk
      ? t.streakAtRisk
      : t.streakStartHint
  ).replace(/95%/g, `${passingScore}%`);

  return (
    <section
      aria-label={t.streakTitle}
      className={`rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } flex flex-col md:flex-row md:items-center justify-between gap-5`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
            status.displayStreak > 0
              ? 'border-blue-600/30 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
              : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400'
          }`}
        >
          <Flame className="w-5 h-5" />
        </div>

        <div className="space-y-1">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {t.streakTitle}
            </h2>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
              {t.streakBestLabel}: {status.longestStreak} {t.streakDaysUnit}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span
              data-testid="streak-count"
              className="text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-white"
            >
              {status.displayStreak}
            </span>
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              {t.streakDaysUnit}
            </span>
          </div>

          <p
            className={`text-xs ${
              status.completedToday
                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                : status.atRisk
                  ? 'text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {hintText}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 shrink-0">
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 md:text-right">
          {t.streakLast7Days}
        </p>
        <div className="grid grid-cols-7 gap-1.5">
          {status.last7Days.map((day) => (
            <div key={day.dateKey} className="flex flex-col items-center gap-1">
              <div
                title={day.dateKey}
                aria-label={`${day.dateKey}: ${day.completed ? 'completed' : 'pending'}`}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs border transition-colors ${
                  day.completed
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : day.isToday
                      ? 'border-blue-600/60 dark:border-blue-400/60 bg-zinc-50 dark:bg-zinc-950 text-zinc-400'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400'
                }`}
              >
                {day.completed ? <Check className="w-3.5 h-3.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-current opacity-30" />}
              </div>
              <span
                className={`text-[10px] font-medium ${
                  day.isToday
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
