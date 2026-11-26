import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, TrendingDown, TrendingUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildPeerComparisonData,
  summarizeUserBookProgress,
  type PeerComparisonRow,
  type SharedBookProgressRecord,
} from '../lib/peerComparison';
import {
  fetchPeerBookProgress,
  syncSharedBookProgress,
} from '../services/tutorService';
import type { TranslationDictionary } from '../lib/i18n';
import type { BookRecord, LessonSession } from '../types';

interface PeerComparisonSectionProps {
  uid: string | null;
  isPreviewMode: boolean;
  lessons: LessonSession[];
  books: BookRecord[];
  passingScore?: number;
  t: TranslationDictionary;
}

export const PeerComparisonSection: React.FC<PeerComparisonSectionProps> = ({
  uid,
  isPreviewMode,
  lessons,
  books,
  passingScore = 95,
  t,
}) => {
  const [peerRecords, setPeerRecords] = useState<SharedBookProgressRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const lastSyncedSigRef = useRef<string>('');

  const userSummaries = useMemo(
    () => summarizeUserBookProgress(lessons, books, passingScore),
    [lessons, books, passingScore]
  );

  const catalogKeys = useMemo(
    () => userSummaries.map((s) => s.catalogKey),
    [userSummaries]
  );

  const syncSignature = useMemo(
    () =>
      `${uid || 'anon'}:${userSummaries
        .map((s) => `${s.catalogKey}=${s.userAvgMastery}/${s.topicsMastered}`)
        .join('|')}`,
    [uid, userSummaries]
  );

  useEffect(() => {
    if (!uid || userSummaries.length === 0) {
      setPeerRecords([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const run = async () => {
      try {
        if (lastSyncedSigRef.current !== syncSignature) {
          await syncSharedBookProgress(uid, userSummaries);
          lastSyncedSigRef.current = syncSignature;
        }
        const fetched = await fetchPeerBookProgress(catalogKeys);
        if (!cancelled) {
          setPeerRecords(fetched);
        }
      } catch {
        // Keep current state cleanly if offline or throttled
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [uid, syncSignature, catalogKeys, userSummaries]);

  const comparison = useMemo(
    () =>
      buildPeerComparisonData({
        userSummaries,
        peerRecords,
        currentUid: uid,
        isPreviewMode,
      }),
    [userSummaries, peerRecords, uid, isPreviewMode]
  );

  const chartData = useMemo(
    () =>
      comparison.rows.slice(0, 8).map((row) => ({
        name:
          row.bookTitle.length > 22
            ? `${row.bookTitle.slice(0, 20)}…`
            : row.bookTitle,
        fullTitle: row.bookTitle,
        userAvg: row.userAvgMastery,
        peerAvg: row.peerAvgMastery ?? 0,
        hasPeers: row.peerAvgMastery !== null,
      })),
    [comparison.rows]
  );

  const standingBadge = (row: PeerComparisonRow) => {
    if (row.standing === 'no_peers' || row.deltaFromPeer === null) {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
          <Minus className="w-3.5 h-3.5" />
          <span>{t.peerStandingNoPeers}</span>
        </span>
      );
    }
    if (row.standing === 'ahead') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>
            {t.peerStandingAhead} (+{row.deltaFromPeer}%)
          </span>
        </span>
      );
    }
    if (row.standing === 'behind') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
          <TrendingDown className="w-3.5 h-3.5" />
          <span>
            {t.peerStandingBehind} ({row.deltaFromPeer}%)
          </span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
        <Minus className="w-3.5 h-3.5" />
        <span>
          {t.peerStandingOnPar} ({row.deltaFromPeer >= 0 ? `+${row.deltaFromPeer}` : row.deltaFromPeer}%)
        </span>
      </span>
    );
  };

  return (
    <section
      data-testid="peer-comparison-section"
      aria-label={t.peerTitle}
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.peerTitle}
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.peerSubtitle}</p>
        </div>

        {loading && (
          <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            …
          </span>
        )}
      </div>

      {comparison.rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-6 text-center space-y-1">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t.peerEmptyTitle}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.peerEmptyBody}</p>
        </div>
      ) : (
        <>
          {/* Summary Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.peerBooksComparedLabel}
              </p>
              <p className="text-xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                {comparison.rows.length}
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.peerYourAvgLabel}
              </p>
              <p className="text-xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {comparison.overallUserAvg}%
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.peerOthersAvgLabel}
              </p>
              <p className="text-xl font-bold font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {comparison.overallPeerAvg !== null ? `${comparison.overallPeerAvg}%` : '—'}
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.peerDifferenceLabel}
              </p>
              <p
                className={`text-xl font-bold font-mono tabular-nums ${
                  comparison.overallDelta === null
                    ? 'text-zinc-500 dark:text-zinc-400'
                    : comparison.overallDelta >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {comparison.overallDelta === null
                  ? '—'
                  : comparison.overallDelta >= 0
                    ? `+${comparison.overallDelta}%`
                    : `${comparison.overallDelta}%`}
              </p>
            </div>
          </div>

          {/* Grouped Bar Chart: You vs Peers */}
          <div className="h-[240px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 16, left: -12, bottom: 8 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" opacity={0.45} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#71717a' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#71717a' }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  formatter={(value, name) => [
                    `${Number(value ?? 0)}%`,
                    name === 'userAvg' ? t.peerYouBarLabel : t.peerOthersBarLabel,
                  ]}
                  labelFormatter={(_, payload) =>
                    String(payload?.[0]?.payload?.fullTitle || '')
                  }
                  contentStyle={{
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    borderColor: '#d4d4d8',
                  }}
                />
                <Legend
                  formatter={(val) =>
                    val === 'userAvg' ? t.peerYouBarLabel : t.peerOthersBarLabel
                  }
                  wrapperStyle={{ fontSize: '12px' }}
                />
                <Bar
                  dataKey="userAvg"
                  name="userAvg"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="peerAvg"
                  name="peerAvg"
                  fill="#94a3b8"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Textbook Comparison Breakdown Rows */}
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-800">
            {comparison.rows.map((row) => (
              <div
                key={row.catalogKey}
                data-testid={`peer-row-${row.catalogKey}`}
                className="p-4 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                      {row.bookTitle}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {row.peerStudentCount} {t.peerStudentsUnit}
                    </p>
                  </div>
                  <div className="shrink-0">{standingBadge(row)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-zinc-600 dark:text-zinc-400">{t.peerYouBarLabel}</span>
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {row.userAvgMastery}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${row.userAvgMastery}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {t.peerOthersBarLabel}
                      </span>
                      <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                        {row.peerAvgMastery !== null ? `${row.peerAvgMastery}%` : '—'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-zinc-400 dark:bg-zinc-500 rounded-full"
                        style={{ width: `${row.peerAvgMastery ?? 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
