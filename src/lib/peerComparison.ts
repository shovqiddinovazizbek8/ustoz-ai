import type { BookRecord, LessonSession } from '../types';

export interface SharedBookProgressRecord {
  entryId: string;
  ownerId: string;
  catalogKey: string;
  bookTitle: string;
  avgMastery: number;
  topicsStudied: number;
  topicsMastered: number;
  updatedAt?: unknown;
}

export interface UserBookSummary {
  catalogKey: string;
  bookId: string;
  bookTitle: string;
  userAvgMastery: number;
  topicsStudied: number;
  topicsMastered: number;
}

export type PeerStanding = 'ahead' | 'on_par' | 'behind' | 'no_peers';

export interface PeerComparisonRow {
  catalogKey: string;
  bookTitle: string;
  userAvgMastery: number;
  peerAvgMastery: number | null;
  peerStudentCount: number;
  deltaFromPeer: number | null;
  standing: PeerStanding;
  userTopicsMastered: number;
  peerAvgTopicsMastered: number | null;
}

export interface PeerComparisonSummary {
  rows: PeerComparisonRow[];
  comparedBooksCount: number;
  overallUserAvg: number;
  overallPeerAvg: number | null;
  overallDelta: number | null;
}

const PREVIEW_PEER_BASELINES: Record<
  string,
  { peerAvgMastery: number; peerStudentCount: number; peerAvgTopicsMastered: number }
> = {
  sample_physics_kinematics: {
    peerAvgMastery: 78,
    peerStudentCount: 18,
    peerAvgTopicsMastered: 1,
  },
};

/**
 * Strips any 8-char UID prefix from scoped catalog IDs so all learners studying the
 * same textbook share a canonical key for anonymous peer comparison.
 */
export function canonicalCatalogKey(bookId: string, bookTitle?: string): string {
  const cleanId = (bookId || '').trim();
  const schoolMatch = cleanId.match(/(?:^[a-zA-Z0-9]{8}_)?(school_g\d+_[a-z0-9_]+)$/);
  if (schoolMatch) {
    return schoolMatch[1].slice(0, 128);
  }
  if (cleanId && !cleanId.startsWith('book_') && !cleanId.startsWith('preview_')) {
    return cleanId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || 'book_unknown';
  }
  const slug = (bookTitle || cleanId || 'book')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100);
  return `shared_${slug || 'textbook'}`;
}

export function summarizeUserBookProgress(
  lessons: LessonSession[],
  books: BookRecord[],
  passingScore = 95
): UserBookSummary[] {
  const byBookKey = new Map<
    string,
    {
      bookId: string;
      bookTitle: string;
      scores: Map<string, number>;
    }
  >();

  for (const lesson of lessons) {
    const score = Math.max(0, Math.min(100, Math.round(lesson.masteryScore ?? 0)));
    const hasActivity = score > 0 || (lesson.messages?.length ?? 0) > 0;
    if (!hasActivity) continue;

    const matchedBook = books.find(
      (b) =>
        b.bookId === lesson.bookId ||
        b.bookId.endsWith(`_${lesson.bookId}`) ||
        lesson.bookId.endsWith(`_${b.bookId}`)
    );
    const title = matchedBook?.title || lesson.bookId;
    const key = canonicalCatalogKey(matchedBook?.bookId || lesson.bookId, title);

    const bucket = byBookKey.get(key) || {
      bookId: matchedBook?.bookId || lesson.bookId,
      bookTitle: title,
      scores: new Map<string, number>(),
    };
    const prevScore = bucket.scores.get(lesson.topicId) ?? 0;
    bucket.scores.set(lesson.topicId, Math.max(prevScore, score));
    byBookKey.set(key, bucket);
  }

  const summaries: UserBookSummary[] = [];
  for (const [catalogKey, entry] of byBookKey.entries()) {
    const values = Array.from(entry.scores.values());
    if (values.length === 0) continue;
    const sum = values.reduce((acc, v) => acc + v, 0);
    const topicsMastered = values.filter((v) => v >= passingScore).length;
    summaries.push({
      catalogKey,
      bookId: entry.bookId,
      bookTitle: entry.bookTitle,
      userAvgMastery: Math.round(sum / values.length),
      topicsStudied: values.length,
      topicsMastered,
    });
  }

  return summaries.sort((a, b) => b.userAvgMastery - a.userAvgMastery);
}

export function buildPeerComparisonData(params: {
  userSummaries: UserBookSummary[];
  peerRecords: SharedBookProgressRecord[];
  currentUid: string | null;
  isPreviewMode?: boolean;
}): PeerComparisonSummary {
  const { userSummaries, peerRecords, currentUid, isPreviewMode = false } = params;

  const peerBuckets = new Map<
    string,
    { sumMastery: number; sumMasteredTopics: number; count: number }
  >();

  for (const rec of peerRecords) {
    if (currentUid && rec.ownerId === currentUid) continue;
    const bucket = peerBuckets.get(rec.catalogKey) || {
      sumMastery: 0,
      sumMasteredTopics: 0,
      count: 0,
    };
    bucket.sumMastery += Math.max(0, Math.min(100, Number(rec.avgMastery) || 0));
    bucket.sumMasteredTopics += Math.max(0, Number(rec.topicsMastered) || 0);
    bucket.count += 1;
    peerBuckets.set(rec.catalogKey, bucket);
  }

  const rows: PeerComparisonRow[] = userSummaries.map((item) => {
    const livePeers = peerBuckets.get(item.catalogKey);
    let peerAvgMastery: number | null = null;
    let peerStudentCount = 0;
    let peerAvgTopicsMastered: number | null = null;

    if (livePeers && livePeers.count > 0) {
      peerStudentCount = livePeers.count;
      peerAvgMastery = Math.round(livePeers.sumMastery / livePeers.count);
      peerAvgTopicsMastered =
        Math.round((livePeers.sumMasteredTopics / livePeers.count) * 10) / 10;
    } else if (!currentUid && isPreviewMode) {
      const fallback = PREVIEW_PEER_BASELINES[item.catalogKey] || {
        peerAvgMastery: Math.max(45, Math.min(82, item.userAvgMastery - 6)),
        peerStudentCount: 12,
        peerAvgTopicsMastered: Math.max(1, item.topicsMastered),
      };
      peerAvgMastery = fallback.peerAvgMastery;
      peerStudentCount = fallback.peerStudentCount;
      peerAvgTopicsMastered = fallback.peerAvgTopicsMastered;
    }

    const deltaFromPeer =
      peerAvgMastery !== null ? item.userAvgMastery - peerAvgMastery : null;

    let standing: PeerStanding = 'no_peers';
    if (deltaFromPeer !== null) {
      if (deltaFromPeer >= 3) standing = 'ahead';
      else if (deltaFromPeer <= -3) standing = 'behind';
      else standing = 'on_par';
    }

    return {
      catalogKey: item.catalogKey,
      bookTitle: item.bookTitle,
      userAvgMastery: item.userAvgMastery,
      peerAvgMastery,
      peerStudentCount,
      deltaFromPeer,
      standing,
      userTopicsMastered: item.topicsMastered,
      peerAvgTopicsMastered,
    };
  });

  const comparedRows = rows.filter((r) => r.peerAvgMastery !== null);
  const overallUserAvg =
    rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + r.userAvgMastery, 0) / rows.length)
      : 0;
  const overallPeerAvg =
    comparedRows.length > 0
      ? Math.round(
          comparedRows.reduce((sum, r) => sum + (r.peerAvgMastery ?? 0), 0) /
            comparedRows.length
        )
      : null;
  const overallDelta =
    comparedRows.length > 0 && overallPeerAvg !== null
      ? Math.round(
          comparedRows.reduce((sum, r) => sum + r.userAvgMastery, 0) /
            comparedRows.length
        ) - overallPeerAvg
      : null;

  return {
    rows,
    comparedBooksCount: comparedRows.length,
    overallUserAvg,
    overallPeerAvg,
    overallDelta,
  };
}
