import React, { useState } from 'react';
import { BookOpen, GraduationCap, Mic, Upload } from 'lucide-react';
import { AuthPanel } from '../components/AuthPanel';
import { SrsReviewPanel } from '../components/SrsReviewPanel';
import { StreakCard } from '../components/StreakCard';
import type { StreakState } from '../lib/streak';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, BookRecord, LessonSession, PlatformSettings, UserProfile } from '../types';
import type { NavTab } from '../components/Header';

interface HomePageProps {
  isAuthenticated: boolean;
  isPreviewMode: boolean;
  profile: UserProfile | null;
  streak: Partial<StreakState> | null | undefined;
  language: AppLanguage;
  books: BookRecord[];
  lessons: LessonSession[];
  settings: PlatformSettings;
  passingScore?: number;
  onNavigate: (tab: NavTab) => void;
  onOpenLesson: (book: BookRecord, topicId?: string, startVoice?: boolean) => void;
  onGoogleSignIn: () => Promise<void>;
  onAppleSignIn: () => Promise<void>;
  onEnterPreview: () => void;
  loadingProvider: 'google' | 'apple' | null;
  authError: string | null;
  t: TranslationDictionary;
}

export const HomePage: React.FC<HomePageProps> = ({
  isAuthenticated,
  isPreviewMode,
  profile,
  streak,
  language,
  books,
  lessons,
  settings,
  passingScore = 95,
  onNavigate,
  onOpenLesson,
  onGoogleSignIn,
  onAppleSignIn,
  onEnterPreview,
  loadingProvider,
  authError,
  t,
}) => {
  const [bannerError, setBannerError] = useState(false);
  const latestBook = books[0] || null;
  const canUseWorkspace = isAuthenticated || isPreviewMode;

  const levelLabel = (level: BookRecord['inferredLevel']) => {
    if (level === 'school') return t.levelSchool;
    if (level === 'university') return t.levelUniversity;
    return t.levelLyceum;
  };

  return (
    <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
          <div className="space-y-4">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {t.tagline}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight [text-wrap:balance]">
              {t.heroHeading}
            </h1>
            <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
              {t.heroBody.replace(/95%/g, `${passingScore}%`)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
            >
              <Upload className="w-4 h-4" />
              <span>{t.ctaUploadBook}</span>
            </button>

            {latestBook && (
              <button
                type="button"
                onClick={() => onOpenLesson(latestBook, latestBook.lastTopicId, false)}
                className="min-h-[44px] px-5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{t.ctaContinueLesson}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (latestBook) {
                  onOpenLesson(latestBook, latestBook.lastTopicId, true);
                } else {
                  onNavigate('lessons');
                }
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
            >
              <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{t.ctaStartVoice}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[240px] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950">
            {!bannerError ? (
              <img
                src="/assets/ustoz-banner.jpg"
                alt="Ustoz AI official tutor and brand banner"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white bg-zinc-900">
                <p className="text-xl font-bold">Ustoz AI</p>
                <p className="text-sm text-zinc-400 mt-1">{t.tagline}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sign-in gate when unauthenticated and not previewing */}
      {!canUseWorkspace && (
        <AuthPanel
          onGoogleSignIn={onGoogleSignIn}
          onAppleSignIn={onAppleSignIn}
          onEnterPreview={onEnterPreview}
          loadingProvider={loadingProvider}
          authError={authError}
          t={t}
        />
      )}

      {/* Daily Mastery Streak Counter */}
      {canUseWorkspace && (
        <StreakCard streak={streak} language={language} passingScore={passingScore} t={t} />
      )}

      {/* Spaced Repetition Daily Review Queue */}
      {canUseWorkspace && (
        <SrsReviewPanel
          variant="home"
          lessons={lessons}
          books={books}
          passingScore={passingScore}
          onSelectTopic={(bookId, topicId) => {
            const target = books.find(
              (b) =>
                b.bookId === bookId ||
                b.bookId.endsWith(`_${bookId}`) ||
                bookId.endsWith(`_${b.bookId}`)
            );
            if (target) {
              onOpenLesson(target, topicId, false);
            }
          }}
          t={t}
        />
      )}

      {/* First 500 Promotion Banner */}
      {settings.promoEnabled && (
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.promoBannerTitle}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t.promoBannerBody}
            </p>
          </div>
          {profile && (
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 tabular-nums shrink-0">
              #{profile.registrationNumber} ·{' '}
              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                {profile.plan.toUpperCase()}
              </span>
            </div>
          )}
        </section>
      )}

      {/* Saved & Pre-loaded School Textbooks Overview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">
            {t.recentBooksTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('books')}
            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            {t.ctaBrowseBooks} ({books.length})
          </button>
        </div>

        {books.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-zinc-400" />
            <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
              {t.noBooksYet}
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t.uploadFirstBook}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
            >
              {t.ctaUploadBook}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.slice(0, 6).map((book) => {
              const topicCount = book.chapters.reduce(
                (sum, ch) => sum + (ch.topics?.length || 0),
                0
              );
              return (
                <div
                  key={book.bookId}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-zinc-950 dark:text-white line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {book.author || 'Unknown'} · {levelLabel(book.inferredLevel)} · {topicCount} {t.topicsLabel.toLowerCase()}
                    </p>
                    {book.summary && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">
                        {book.summary}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {book.masteryAverage ?? 0}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(book, book.lastTopicId, false)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      {t.resumeLesson}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
