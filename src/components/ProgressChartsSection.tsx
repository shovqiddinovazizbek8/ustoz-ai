import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, TrendingUp } from 'lucide-react';
import {
  buildProgressAnalytics,
  type ProgressWindowDays,
} from '../lib/progressCharts';
import type { StreakState } from '../lib/streak';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, BookRecord, LessonSession } from '../types';

interface ProgressChartsSectionProps {
  lessons: LessonSession[];
  books: BookRecord[];
  streak?: Partial<StreakState> | null;
  passingScore?: number;
  language: AppLanguage;
  t: TranslationDictionary;
}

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

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: CustomTooltipPayloadItem[];
  unit?: string;
}

const ChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  label,
  payload,
  unit = '',
}) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 shadow-sm text-xs space-y-1">
      {label && (
        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>
      )}
      {payload.map((entry, idx) => (
        <div key={`${entry.dataKey || idx}`} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: entry.color || '#2563eb' }}
            />
            <span>{entry.name}</span>
          </span>
          <span className="font-mono font-semibold tabular-nums text-zinc-950 dark:text-white">
            {entry.value ?? 0}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
};

export const ProgressChartsSection: React.FC<ProgressChartsSectionProps> = ({
  lessons,
  books,
  streak,
  passingScore = 95,
  language,
  t,
}) => {
  const [windowDays, setWindowDays] = useState<ProgressWindowDays>(14);
  const isDark = useIsDarkTheme();

  const analytics = useMemo(
    () =>
      buildProgressAnalytics({
        lessons,
        books,
        streak,
        days: windowDays,
        passingScore,
        language,
      }),
    [lessons, books, streak, windowDays, passingScore, language]
  );

  const axisStroke = isDark ? '#71717a' : '#71717a';
  const gridStroke = isDark ? '#27272a' : '#e4e4e7';
  const neutralSliceFill = isDark ? '#27272a' : '#e4e4e7';

  const statusMeta = {
    mastered: { label: t.chartStatusMastered, fill: '#10b981' },
    inProgress: { label: t.chartStatusInProgress, fill: '#2563eb' },
    notStarted: { label: t.chartStatusNotStarted, fill: neutralSliceFill },
  };

  const pieData = analytics.topicBreakdown
    .filter((item) => item.count > 0)
    .map((item) => ({
      key: item.key,
      name: statusMeta[item.key].label,
      value: item.count,
      percentage: item.percentage,
      fill: statusMeta[item.key].fill,
    }));

  const effectivePieData =
    pieData.length > 0
      ? pieData
      : [{ key: 'notStarted', name: t.chartStatusNotStarted, value: 1, percentage: 100, fill: neutralSliceFill }];

  const tickInterval = windowDays === 30 ? 4 : windowDays === 14 ? 1 : 0;

  return (
    <section
      aria-label={t.progressChartsTitle}
      data-testid="progress-charts-section"
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-6"
    >
      {/* Section Header + Time Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.progressChartsTitle}
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {t.progressChartsSubtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart date range"
          className="inline-flex rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-1 self-start sm:self-auto"
        >
          {(
            [
              { days: 7 as const, label: t.chartRange7d },
              { days: 14 as const, label: t.chartRange14d },
              { days: 30 as const, label: t.chartRange30d },
            ]
          ).map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setWindowDays(opt.days)}
              aria-pressed={windowDays === opt.days}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                windowDays === opt.days
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.kpiAvgMastery}</p>
            <p
              data-testid="kpi-avg-mastery"
              className="text-xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white mt-0.5"
            >
              {analytics.summary.averageMastery}%
            </p>
          </div>
          <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
        </div>

        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.kpiActiveDays}</p>
            <p
              data-testid="kpi-active-days"
              className="text-xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white mt-0.5"
            >
              {analytics.summary.activeStudyDays}
              <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                {' '}/ {windowDays}
              </span>
            </p>
          </div>
          <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
        </div>

        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.kpiTopicsMastered.replace(/95%/g, `${passingScore}%`)}
            </p>
            <p
              data-testid="kpi-topics-mastered"
              className="text-xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white mt-0.5"
            >
              {analytics.summary.masteredTopics}
              <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                {' '}/ {analytics.summary.totalTopics}
              </span>
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </div>
      </div>

      {!analytics.hasActivity && (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-950/60 p-4 text-center space-y-1">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t.chartEmptyTitle}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.chartEmptyBody}
          </p>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Mastery Progress Over Time */}
        <div
          data-testid="chart-mastery-over-time"
          className="lg:col-span-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/60 p-4 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.chartMasteryOverTimeTitle}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.chartMasteryOverTimeDesc.replace(/95%/g, `${passingScore}%`)}
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
              — {passingScore}%
            </span>
          </div>

          <div className="w-full h-56 min-w-0">
            <ResponsiveContainer width="100%" height={224} minWidth={0}>
              <AreaChart
                data={analytics.masterySeries}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ustozMasteryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                  interval={tickInterval}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<ChartTooltip unit="%" />} />
                <ReferenceLine
                  y={passingScore}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Area
                  type="monotone"
                  dataKey="mastery"
                  name={t.kpiAvgMastery}
                  stroke="#2563eb"
                  strokeWidth={2.25}
                  fill="url(#ustozMasteryFill)"
                  activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Lesson Frequency */}
        <div
          data-testid="chart-lesson-frequency"
          className="lg:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/60 p-4 space-y-3"
        >
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {t.chartFrequencyTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.chartFrequencyDesc}
            </p>
          </div>

          <div className="w-full h-56 min-w-0">
            <ResponsiveContainer width="100%" height={224} minWidth={0}>
              <BarChart
                data={analytics.frequencySeries}
                margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                  interval={tickInterval}
                />
                <YAxis
                  allowDecimals={false}
                  stroke={axisStroke}
                  tick={{ fontSize: 11, fill: axisStroke }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="lessons"
                  name={t.chartSessionsLabel}
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="interactions"
                  name={t.chartInteractionsLabel}
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Topic Completion Rates */}
        <div
          data-testid="chart-topic-completion"
          className="lg:col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/60 p-4 space-y-3 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {t.chartTopicCompletionTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.chartTopicCompletionDesc.replace(/95%/g, `${passingScore}%`)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 relative h-44 min-w-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={176} minWidth={0}>
                <PieChart>
                  <Pie
                    data={effectivePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={effectivePieData.length > 1 ? 3 : 0}
                    stroke="none"
                    isAnimationActive={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                  {analytics.summary.topicCompletionRate}%
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  {t.chartStatusMastered}
                </span>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              {analytics.topicBreakdown.map((slice) => {
                const meta = statusMeta[slice.key];
                return (
                  <div key={slice.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300 font-medium">
                        <span
                          className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                          style={{ backgroundColor: meta.fill }}
                        />
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono tabular-nums text-zinc-950 dark:text-white font-semibold">
                        {slice.count} ({slice.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${slice.percentage}%`,
                          backgroundColor: meta.fill,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {analytics.bookCompletions.length > 0 && (
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
                  {analytics.bookCompletions.slice(0, 3).map((bookItem) => (
                    <div
                      key={bookItem.bookId}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="text-zinc-600 dark:text-zinc-400 truncate">
                        {bookItem.shortTitle}
                      </span>
                      <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200 shrink-0">
                        {bookItem.mastered}/{bookItem.total} ({bookItem.completionRate}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
