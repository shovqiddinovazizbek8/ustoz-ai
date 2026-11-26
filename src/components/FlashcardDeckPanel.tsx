import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Volume2,
} from 'lucide-react';
import {
  extractChapterFlashcards,
  mergeAiFlashcards,
  shuffleFlashcards,
  type FlashcardItem,
  type FlashcardRating,
} from '../lib/flashcards';
import { requestChapterFlashcards } from '../services/tutorService';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, BookChapter, BookRecord, LessonNote } from '../types';

interface FlashcardDeckPanelProps {
  book: BookRecord;
  chapter: BookChapter | null;
  notes: LessonNote[];
  language: AppLanguage;
  onSpeakText?: (id: string, text: string) => void;
  onReturnToLesson: () => void;
  t: TranslationDictionary;
}

export const FlashcardDeckPanel: React.FC<FlashcardDeckPanelProps> = ({
  book,
  chapter,
  notes,
  language,
  onSpeakText,
  onReturnToLesson,
  t,
}) => {
  const chapterKey = `${book.bookId}::${chapter?.chapterId || 'default'}::${language}`;

  const fallbackCards = useMemo(
    () => extractChapterFlashcards(chapter, notes),
    [chapter, notes]
  );

  const [enrichedByChapter, setEnrichedByChapter] = useState<
    Record<string, FlashcardItem[]>
  >({});
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [ratingsByChapter, setRatingsByChapter] = useState<
    Record<string, Record<string, FlashcardRating>>
  >({});
  const [filterMode, setFilterMode] = useState<'all' | 'review'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const baseCards = useMemo(() => {
    const base = enrichedByChapter[chapterKey] || fallbackCards;
    if (!shuffledOrder) return base;
    const byId = new Map(base.map((c) => [c.id, c]));
    const ordered: FlashcardItem[] = [];
    for (const id of shuffledOrder) {
      const card = byId.get(id);
      if (card) {
        ordered.push(card);
        byId.delete(id);
      }
    }
    for (const remaining of byId.values()) {
      ordered.push(remaining);
    }
    return ordered;
  }, [enrichedByChapter, chapterKey, fallbackCards, shuffledOrder]);

  const ratings = ratingsByChapter[chapterKey] || {};

  const visibleCards = useMemo(() => {
    if (filterMode === 'review') {
      return baseCards.filter((card) => ratings[card.id] !== 'known');
    }
    return baseCards;
  }, [baseCards, filterMode, ratings]);

  const knownCount = useMemo(
    () => baseCards.filter((card) => ratings[card.id] === 'known').length,
    [baseCards, ratings]
  );

  // Reset cursor & flip when changing book/chapter/language
  useEffect(() => {
    setShuffledOrder(null);
    setFilterMode('all');
    setCardIndex(0);
    setFlipped(false);
    setAiError(null);
  }, [chapterKey]);

  const safeIndex =
    visibleCards.length === 0 ? 0 : Math.min(cardIndex, visibleCards.length - 1);
  const activeCard = visibleCards[safeIndex] || null;
  const allMastered = baseCards.length > 0 && knownCount === baseCards.length;

  const handleNext = () => {
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % visibleCards.length);
  };

  const handlePrev = () => {
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + visibleCards.length) % visibleCards.length);
  };

  const handleRate = (rating: FlashcardRating) => {
    if (!activeCard) return;
    setRatingsByChapter((prev) => ({
      ...prev,
      [chapterKey]: {
        ...(prev[chapterKey] || {}),
        [activeCard.id]: rating,
      },
    }));
    setFlipped(false);
    if (filterMode === 'review' && rating === 'known') {
      setCardIndex((prev) =>
        visibleCards.length <= 1 ? 0 : Math.min(prev, visibleCards.length - 2)
      );
    } else if (visibleCards.length > 1) {
      setCardIndex((prev) => (prev + 1) % visibleCards.length);
    }
  };

  const handleShuffle = () => {
    const shuffled = shuffleFlashcards(baseCards);
    setShuffledOrder(shuffled.map((c) => c.id));
    setCardIndex(0);
    setFlipped(false);
  };

  const handleResetProgress = () => {
    setRatingsByChapter((prev) => ({
      ...prev,
      [chapterKey]: {},
    }));
    setFilterMode('all');
    setCardIndex(0);
    setFlipped(false);
  };

  const handleAiRefresh = async () => {
    if (!chapter || chapter.topics.length === 0 || aiLoading) return;
    setAiError(null);
    setAiLoading(true);
    try {
      const result = await requestChapterFlashcards({
        bookTitle: book.title,
        chapterTitle: chapter.title,
        topics: chapter.topics.map((tp) => ({
          title: tp.title,
          summary: tp.summary || '',
          excerpt: tp.excerpt || '',
          keyTerms: tp.keyTerms || [],
          formulas: tp.formulas || [],
        })),
        language,
      });

      if (Array.isArray(result.cards) && result.cards.length > 0) {
        const merged = mergeAiFlashcards(result.cards, fallbackCards, chapter);
        setEnrichedByChapter((prev) => ({
          ...prev,
          [chapterKey]: merged,
        }));
        setShuffledOrder(null);
        setCardIndex(0);
        setFlipped(false);
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Failed to extract flashcards with AI.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Keyboard shortcuts for rapid desktop study
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!activeCard) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === '1') {
        e.preventDefault();
        handleRate('review');
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate('known');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard?.id, visibleCards.length, filterMode]);

  const progressPct =
    baseCards.length > 0 ? Math.round((knownCount / baseCards.length) * 100) : 0;

  return (
    <div className="space-y-4" data-testid="flashcard-mode-panel">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="truncate">
              {t.flashcardChapterLabel}: {chapter?.title || book.title}
            </span>
          </div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
            {t.flashcardsTitle}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.flashcardsSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-1">
            <button
              type="button"
              data-testid="flashcard-filter-all"
              onClick={() => {
                setFilterMode('all');
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {t.flashcardFilterAll} ({baseCards.length})
            </button>
            <button
              type="button"
              data-testid="flashcard-filter-review"
              onClick={() => {
                setFilterMode('review');
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                filterMode === 'review'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {t.flashcardFilterReview} ({Math.max(0, baseCards.length - knownCount)})
            </button>
          </div>

          <button
            type="button"
            data-testid="flashcard-shuffle-btn"
            disabled={baseCards.length < 2}
            onClick={handleShuffle}
            className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{t.flashcardShuffleBtn}</span>
          </button>

          <button
            type="button"
            data-testid="flashcard-ai-refresh-btn"
            disabled={aiLoading || !chapter || chapter.topics.length === 0}
            onClick={() => void handleAiRefresh()}
            className="min-h-[34px] px-3 py-1.5 rounded-lg border border-blue-600/40 bg-blue-50/60 dark:bg-blue-950/30 hover:bg-blue-100/70 dark:hover:bg-blue-950/50 disabled:opacity-50 text-xs font-semibold text-blue-700 dark:text-blue-300 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
            <span>{aiLoading ? t.flashcardAiRefreshingBtn : t.flashcardAiRefreshBtn}</span>
          </button>
        </div>
      </div>

      {/* Mastery Progress Bar */}
      {baseCards.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            <span>
              {knownCount} / {baseCards.length} {t.flashcardKnownCountLabel}
            </span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {progressPct}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {aiError && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{aiError}</span>
        </div>
      )}

      {/* Main Flashcard Stage */}
      {baseCards.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-10 text-center space-y-3">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {t.flashcardEmpty}
          </p>
          <button
            type="button"
            onClick={onReturnToLesson}
            className="min-h-[38px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            {t.flashcardReturnLessonBtn}
          </button>
        </div>
      ) : allMastered && filterMode === 'review' ? (
        <div
          data-testid="flashcard-complete-state"
          className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-8 text-center space-y-4"
        >
          <CheckCircle2 className="w-9 h-9 mx-auto text-emerald-600 dark:text-emerald-400" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-950 dark:text-white">
              {t.flashcardCompleteTitle}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {t.flashcardCompleteBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleResetProgress}
              className="min-h-[38px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.flashcardResetBtn}</span>
            </button>
            <button
              type="button"
              onClick={onReturnToLesson}
              className="min-h-[38px] px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200"
            >
              {t.flashcardReturnLessonBtn}
            </button>
          </div>
        </div>
      ) : (
        activeCard && (
          <div className="space-y-4">
            {/* Interactive Flip Surface */}
            <div
              role="button"
              tabIndex={0}
              data-testid="flashcard-surface"
              aria-pressed={flipped}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`min-h-[250px] rounded-xl border p-6 flex flex-col justify-between gap-4 cursor-pointer select-none transition-transform duration-150 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-blue-600 ${
                flipped
                  ? 'border-blue-600/50 dark:border-blue-400/50 bg-blue-50/35 dark:bg-blue-950/20'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/80 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              {/* Card Top Metadata (Zero-pill discipline) */}
              <div className="flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="truncate font-medium">
                  {flipped ? t.flashcardBackLabel : t.flashcardFrontLabel} · {activeCard.topicTitle}
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {safeIndex + 1} / {visibleCards.length}
                </span>
              </div>

              {/* Card Body */}
              <div className="py-4 text-center space-y-3 max-w-2xl mx-auto">
                {!flipped ? (
                  <>
                    <p
                      data-testid="flashcard-front-term"
                      className={`text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white leading-snug text-balance ${
                        activeCard.kind === 'formula' ? 'font-mono' : ''
                      }`}
                    >
                      {activeCard.term}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {activeCard.term}
                    </p>
                    <p
                      data-testid="flashcard-back-definition"
                      className="text-base sm:text-lg font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed"
                    >
                      {activeCard.definition}
                    </p>
                    {activeCard.example && (
                      <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-1">
                        {activeCard.example}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/80">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {ratings[activeCard.id] === 'known' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.flashcardKnownBtn}</span>
                    </span>
                  ) : ratings[activeCard.id] === 'review' ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.flashcardAgainBtn}</span>
                    </span>
                  ) : (
                    <span>{t.flashcardFlipBtn}</span>
                  )}
                </span>

                <div className="flex items-center gap-2">
                  {onSpeakText && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const spoken = flipped
                          ? `${activeCard.term}. ${activeCard.definition}`
                          : activeCard.term;
                        onSpeakText(`fc_${activeCard.id}`, spoken);
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.flashcardListenBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="flashcard-flip-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFlipped((f) => !f);
                    }}
                    className="min-h-[32px] px-3 py-1 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold"
                  >
                    {t.flashcardFlipBtn}
                  </button>
                </div>
              </div>
            </div>

            {/* Navigation & Recall Rating Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="flashcard-prev-btn"
                  disabled={visibleCards.length <= 1}
                  onClick={handlePrev}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.flashcardPrevBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid="flashcard-next-btn"
                  disabled={visibleCards.length <= 1}
                  onClick={handleNext}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5"
                >
                  <span>{t.flashcardNextBtn}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="flashcard-again-btn"
                  onClick={() => handleRate('review')}
                  className="flex-1 sm:flex-initial min-h-[40px] px-4 py-2 rounded-lg border border-amber-500/50 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.flashcardAgainBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid="flashcard-known-btn"
                  onClick={() => handleRate('known')}
                  className="flex-1 sm:flex-initial min-h-[40px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.flashcardKnownBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};
