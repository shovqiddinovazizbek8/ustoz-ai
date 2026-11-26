import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Clock, Layers, Target } from 'lucide-react';
import {
  buildDailyGoalProgress,
  loadTodayStudyMinutes,
  sanitizeDailyGoal,
} from '../lib/dailyGoal';
import type { StreakState } from '../lib/streak';
import type { TranslationDictionary } from '../lib/i18n';
import type {
  AppLanguage,
  DailyGoalType,
  DailyLearningGoal,
  LessonSession,
} from '../types';

interface DailyGoalCardProps {
  goal: DailyLearningGoal;
  onSaveGoal: (goal: DailyLearningGoal) => Promise<void> | void;
  lessons: LessonSession[];
  streak?: Partial<StreakState> | null;
  passingScore?: number;
  language: AppLanguage;
  t: TranslationDictionary;
}

const PRESETS: Record<DailyGoalType, number[]> = {
  minutes: [15, 30, 45, 60],
  topics: [1, 2, 3, 5],
};

function useIsDarkTheme(): boolean {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

interface GoalTooltipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{ value?: number }>;
  unit: string;
}

const GoalTooltip: React.FC<GoalTooltipProps> = ({ active, label, payload, unit }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 shadow-sm text-xs space-y-0.5">
      {label && <p className="font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>}
      <p className="font-mono font-semibold tabular-nums text-zinc-950 dark:text-white">
        {payload[0]?.value ?? 0} {unit}
      </p>
    </div>
  );
};

export const DailyGoalCard: React.FC<DailyGoalCardProps> = ({
  goal,
  onSaveGoal,
  lessons,
  streak,
  passingScore = 95,
  language,
  t,
}) => {
  const [draftType, setDraftType] = useState<DailyGoalType>(goal.type);
  const [draftTarget, setDraftTarget] = useState<number>(goal.target);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const isDark = useIsDarkTheme();

  useEffect(() => {
    setDraftType(goal.type);
    setDraftTarget(goal.target);
  }, [goal.type, goal.target]);

  const todayTrackedMinutes = useMemo(() => loadTodayStudyMinutes(), [lessons.length]);

  const activeDraftGoal = useMemo(
    () => sanitizeDailyGoal({ type: draftType, target: draftTarget }),
    [draftType, draftTarget]
  );

  const progress = useMemo(
    () =>
      buildDailyGoalProgress({
        goal: activeDraftGoal,
        lessons,
        streak,
        todayTrackedMinutes,
        passingScore,
        days: 14,
        language,
      }),
    [activeDraftGoal, lessons, streak, todayTrackedMinutes, passingScore, language]
  );

  const unitLabel =
    activeDraftGoal.type === 'topics' ? t.dailyGoalTopicsUnit : t.dailyGoalMinutesUnit;

  const isDirty =
    activeDraftGoal.type !== goal.type || activeDraftGoal.target !== goal.target;

  const handleTypeSwitch = (nextType: DailyGoalType) => {
    setDraftType(nextType);
    if (nextType !== draftType) {
      setDraftTarget(nextType === 'topics' ? 2 : 30);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveGoal(activeDraftGoal);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  const axisStroke = '#71717a';
  const gridStroke = isDark ? '#27272a' : '#e4e4e7';
  const emptyBarFill = isDark ? '#27272a' : '#e4e4e7';

  // Ring geometry
  const ringSize = 84;
  const strokeWidth = 7;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (progress.percent / 100) * circumference;

  const yMax = Math.max(
    activeDraftGoal.target + (activeDraftGoal.type === 'topics' ? 1 : 10),
    ...progress.series.map((p) => p.value)
  );

  return (
    <section
      data-testid="daily-goal-card"
      aria-label={t.dailyGoalTitle}
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.dailyGoalTitle}
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.dailyGoalSubtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-mono tabular-nums px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 self-start sm:self-auto">
          <span>{t.dailyGoalHitDaysLabel}:</span>
          <strong className="text-zinc-950 dark:text-white">{progress.daysGoalMet} / 14</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Goal Configurator & Today Ring */}
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/70 p-4 space-y-4 flex flex-col justify-between">
          {/* Today's Progress Ring */}
          <div className="flex items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div className="relative shrink-0" style={{ width: ringSize, height: ringSize }}>
              <svg width={ringSize} height={ringSize} className="-rotate-90">
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={isDark ? '#27272a' : '#e4e4e7'}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={progress.completedToday ? '#10b981' : '#2563eb'}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  data-testid="daily-goal-percent"
                  className="text-base font-bold font-mono tabular-nums text-zinc-950 dark:text-white"
                >
                  {progress.percent}%
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.dailyGoalTodayProgress}
              </p>
              <p
                data-testid="daily-goal-today-summary"
                className="text-lg font-bold font-mono tabular-nums text-zinc-950 dark:text-white"
              >
                {progress.todayValue} / {progress.target}{' '}
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                  {unitLabel}
                </span>
              </p>
              {progress.completedToday ? (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.dailyGoalCompletedLabel}</span>
                </p>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {progress.remaining} {unitLabel} {t.dailyGoalRemainingLabel}
                </p>
              )}
            </div>
          </div>

          {/* Goal Form */}
          <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {t.dailyGoalTypeLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  data-testid="goal-type-minutes"
                  onClick={() => handleTypeSwitch('minutes')}
                  aria-pressed={draftType === 'minutes'}
                  className={`py-1.5 px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                    draftType === 'minutes'
                      ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.dailyGoalTypeMinutes}</span>
                </button>
                <button
                  type="button"
                  data-testid="goal-type-topics"
                  onClick={() => handleTypeSwitch('topics')}
                  aria-pressed={draftType === 'topics'}
                  className={`py-1.5 px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                    draftType === 'topics'
                      ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 font-semibold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{t.dailyGoalTypeTopics}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="daily-goal-target-input"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {t.dailyGoalTargetLabel} ({unitLabel})
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESETS[draftType].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraftTarget(preset)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium tabular-nums transition-colors ${
                      draftTarget === preset
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <input
                  id="daily-goal-target-input"
                  data-testid="daily-goal-target-input"
                  type="number"
                  min={1}
                  max={draftType === 'topics' ? 20 : 300}
                  value={draftTarget}
                  onChange={(e) => setDraftTarget(Number(e.target.value) || 1)}
                  className="w-20 h-8 px-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono tabular-nums text-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="submit"
                data-testid="save-daily-goal-btn"
                disabled={saving}
                className="min-h-[36px] px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
              >
                {t.dailyGoalSaveBtn}
              </button>

              {justSaved && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.dailyGoalSavedBadge}</span>
                </span>
              )}
              {!justSaved && isDirty && (
                <span className="text-[11px] text-amber-600 dark:text-amber-400">●</span>
              )}
            </div>
          </form>
        </div>

        {/* 14-Day Recharts Attainment Chart */}
        <div
          data-testid="chart-daily-goal"
          className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/60 p-4 space-y-3 flex flex-col justify-between"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.dailyGoalChartTitle}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.dailyGoalChartDesc}
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
              — {t.dailyGoalTargetLineLabel}: {activeDraftGoal.target} {unitLabel}
            </span>
          </div>

          <div className="w-full h-56 min-w-0">
            <ResponsiveContainer width="100%" height={224} minWidth={0}>
              <BarChart
                data={progress.series}
                margin={{ top: 12, right: 10, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                  interval={1}
                />
                <YAxis
                  domain={[0, yMax]}
                  allowDecimals={false}
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<GoalTooltip unit={unitLabel} />} />
                <ReferenceLine
                  y={activeDraftGoal.target}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                />
                <Bar
                  dataKey="value"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                >
                  {progress.series.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={
                        entry.met
                          ? '#10b981'
                          : entry.value > 0
                            ? '#2563eb'
                            : emptyBarFill
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
