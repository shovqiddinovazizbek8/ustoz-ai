import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowUpRight, BellRing, X } from 'lucide-react';
import { appleProvider, auth, googleProvider } from './firebase';
import { Header, type NavTab } from './components/Header';
import { HomePage } from './pages/HomePage';
import { MyBooksPage } from './pages/MyBooksPage';
import { LessonsPage } from './pages/LessonsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { getTranslations } from './lib/i18n';
import {
  loadDailyGoal,
  loadTodayStudyMinutes,
  sanitizeDailyGoal,
  saveDailyGoalLocal,
} from './lib/dailyGoal';
import {
  clampPassingMasteryPercent,
  DEFAULT_PLATFORM_SETTINGS,
} from './lib/promotion';
import { SAMPLE_BOOK, SAMPLE_LESSONS } from './lib/sampleBook';
import { mergeBooksWithSchoolCatalog } from './lib/schoolTextbooks';
import {
  recordMasteryCompletion,
  shiftDateKey,
  toLocalDateKey,
  type StreakState,
} from './lib/streak';
import {
  buildPersonalizedStudyReminder,
  detectLocalTimezone,
  isReminderDueNow,
  loadStudyReminderPrefsLocal,
  sanitizeReminderTime,
  saveStudyReminderPrefsLocal,
  type StudyReminderPrefs,
} from './lib/studyReminders';
import { subscribeUserBooks } from './services/bookService';
import {
  dispatchPersonalizedStudyReminder,
  getActiveMessagingSwRegistration,
  listenForegroundFcmMessages,
  registerFcmPushNotifications,
  saveStudyReminderPrefs,
  subscribeStudyReminderPrefs,
  type ForegroundNotificationPayload,
} from './services/notificationService';
import { subscribeUserLessons } from './services/tutorService';
import {
  checkIsAdminUser,
  ensureUserProfile,
  recordUserMasteryStreak,
  subscribePlatformSettings,
  subscribeUserProfile,
  updateUserPreferences,
} from './services/userService';
import type {
  AppLanguage,
  BookRecord,
  DailyLearningGoal,
  LessonSession,
  PlatformSettings,
  ThemeMode,
  UserProfile,
} from './types';

function readInitialLanguage(): AppLanguage {
  const saved = localStorage.getItem('ustoz_lang');
  if (saved === 'uz-latn' || saved === 'uz-cyrl' || saved === 'ru' || saved === 'en') {
    return saved;
  }
  return 'uz-latn';
}

function readInitialTheme(): ThemeMode {
  const saved = localStorage.getItem('ustoz_theme');
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved;
  }
  return 'system';
}

function createInitialPreviewStreak(): StreakState {
  const yesterday = shiftDateKey(toLocalDateKey(new Date()), -1);
  return {
    currentStreak: 3,
    longestStreak: 5,
    lastMasteryDate: yesterday,
    streakHistoryDates: [
      shiftDateKey(yesterday, -2),
      shiftDateKey(yesterday, -1),
      yesterday,
    ],
  };
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [language, setLanguage] = useState<AppLanguage>(readInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'apple' | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [isPreviewMode, setIsPreviewMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  });
  const [previewBooks, setPreviewBooks] = useState<BookRecord[]>([SAMPLE_BOOK]);
  const [previewLessons, setPreviewLessons] = useState<Record<string, LessonSession>>(() => ({
    ...SAMPLE_LESSONS,
  }));
  const [previewStreak, setPreviewStreak] = useState<StreakState>(createInitialPreviewStreak);

  const [books, setBooks] = useState<BookRecord[]>([]);
  const [userLessons, setUserLessons] = useState<LessonSession[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [autoStartVoice, setAutoStartVoice] = useState(false);
  const [localDailyGoal, setLocalDailyGoal] = useState<DailyLearningGoal>(() => loadDailyGoal());

  const [reminderPrefs, setReminderPrefs] = useState<StudyReminderPrefs>(() =>
    loadStudyReminderPrefsLocal()
  );
  const [activeToast, setActiveToast] = useState<ForegroundNotificationPayload | null>(null);
  const reminderCreatedAtRef = useRef<unknown>(undefined);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const deepLinkHandledRef = useRef(false);

  const t = getTranslations(language);
  const passingScore = useMemo(
    () => clampPassingMasteryPercent(settings.passingMasteryPercent),
    [settings.passingMasteryPercent]
  );

  useEffect(() => {
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      root.classList.toggle('dark', dark);
    };

    if (theme === 'dark') {
      apply(true);
      return;
    }
    if (theme === 'light') {
      apply(false);
      return;
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  useEffect(() => {
    return subscribePlatformSettings(setSettings);
  }, []);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubBooks: (() => void) | null = null;
    let unsubLessons: (() => void) | null = null;
    let unsubReminders: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      unsubProfile?.();
      unsubBooks?.();
      unsubLessons?.();
      unsubReminders?.();

      if (!user) {
        setProfile(null);
        setBooks([]);
        setUserLessons([]);
        setIsAdmin(false);
        reminderCreatedAtRef.current = undefined;
        setReminderPrefs(loadStudyReminderPrefsLocal());
        setAuthReady(true);
        return;
      }

      setIsPreviewMode(false);
      try {
        const ensured = await ensureUserProfile(user, language, theme);
        setProfile(ensured);
        setLanguage(ensured.preferredLanguage);
        setTheme(ensured.theme);
        const adminStatus = await checkIsAdminUser(user.uid, user.email);
        setIsAdmin(adminStatus);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Profile setup error.');
      }

      unsubProfile = subscribeUserProfile(user.uid, (p) => {
        if (p) setProfile(p);
      });
      unsubBooks = subscribeUserBooks(user.uid, (list) => {
        setBooks(list);
      });
      unsubLessons = subscribeUserLessons(user.uid, (list) => {
        setUserLessons(list);
      });
      unsubReminders = subscribeStudyReminderPrefs(user.uid, (docData) => {
        if (!docData) {
          reminderCreatedAtRef.current = undefined;
          return;
        }
        reminderCreatedAtRef.current = docData.createdAt;
        const synced = saveStudyReminderPrefsLocal({
          enabled: Boolean(docData.enabled),
          preferredTime: sanitizeReminderTime(docData.preferredTime),
          timezone: docData.timezone || detectLocalTimezone(),
          fcmToken: docData.fcmToken || '',
          deliveryMode: docData.deliveryMode || 'none',
          lastSentDateKey: docData.lastSentDateKey || '',
          lastReminderTitle: docData.lastReminderTitle,
          lastReminderBody: docData.lastReminderBody,
        });
        setReminderPrefs(synced);
      });
      setAuthReady(true);
    });

    return () => {
      unsubAuth();
      unsubProfile?.();
      unsubBooks?.();
      unsubLessons?.();
      unsubReminders?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLanguageChange = (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    localStorage.setItem('ustoz_lang', nextLang);
    if (firebaseUser) {
      void updateUserPreferences(firebaseUser.uid, { preferredLanguage: nextLang });
    }
  };

  const handleThemeChange = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    localStorage.setItem('ustoz_theme', nextTheme);
    if (firebaseUser) {
      void updateUserPreferences(firebaseUser.uid, { theme: nextTheme });
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setLoadingProvider('google');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleAppleSignIn = async () => {
    setAuthError(null);
    setLoadingProvider('apple');
    try {
      await signInWithPopup(auth, appleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Apple sign-in failed.';
      setAuthError(
        msg.includes('operation-not-allowed')
          ? `${t.appleSetupHint} (${msg})`
          : msg
      );
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveTab('home');
  };

  const handleMasteryAchieved = () => {
    if (firebaseUser) {
      void recordUserMasteryStreak(firebaseUser.uid);
    } else {
      setPreviewStreak((prev) => recordMasteryCompletion(prev, toLocalDateKey(new Date())));
    }
  };

  const displayedBooks = useMemo(() => {
    const baseBooks = firebaseUser ? books : previewBooks;
    return mergeBooksWithSchoolCatalog(baseBooks, firebaseUser?.uid || null);
  }, [firebaseUser, books, previewBooks]);

  const activeLessons = useMemo(
    () => (firebaseUser ? userLessons : Object.values(previewLessons)),
    [firebaseUser, userLessons, previewLessons]
  );

  const activeStreak: Partial<StreakState> | null = firebaseUser
    ? profile
    : isPreviewMode
      ? previewStreak
      : null;

  const activeDailyGoal: DailyLearningGoal = useMemo(() => {
    if (firebaseUser && profile?.dailyGoalType && profile?.dailyGoalTarget) {
      return sanitizeDailyGoal({
        type: profile.dailyGoalType,
        target: profile.dailyGoalTarget,
      });
    }
    return localDailyGoal;
  }, [firebaseUser, profile?.dailyGoalType, profile?.dailyGoalTarget, localDailyGoal]);

  const handleSaveDailyGoal = async (nextGoal: DailyLearningGoal) => {
    const clean = saveDailyGoalLocal(nextGoal);
    setLocalDailyGoal(clean);
    if (firebaseUser) {
      await updateUserPreferences(firebaseUser.uid, {
        dailyGoalType: clean.type,
        dailyGoalTarget: clean.target,
      });
    }
  };

  const handleOpenLesson = useCallback((book: BookRecord, topicId?: string, startVoice = false) => {
    setSelectedBookId(book.bookId);
    setSelectedTopicId(topicId || book.lastTopicId || book.chapters?.[0]?.topics?.[0]?.topicId || null);
    setAutoStartVoice(startVoice);
    setActiveTab('lessons');
  }, []);

  const handleOpenSuggestedTopic = useCallback(
    (bookId: string, topicId: string) => {
      const target = displayedBooks.find(
        (b) =>
          b.bookId === bookId ||
          b.bookId.endsWith(`_${bookId}`) ||
          bookId.endsWith(`_${b.bookId}`)
      );
      if (target) {
        handleOpenLesson(target, topicId, false);
        setActiveToast(null);
      }
    },
    [displayedBooks, handleOpenLesson]
  );

  // Foreground FCM messages & SW notification click bridge
  useEffect(() => {
    let active = true;
    let unsubFcm: (() => void) | null = null;

    void getActiveMessagingSwRegistration().then((reg) => {
      if (active) swRegistrationRef.current = reg;
    });

    void listenForegroundFcmMessages((payload) => {
      if (active) setActiveToast(payload);
    }).then((unsub) => {
      if (active) {
        unsubFcm = unsub;
      } else {
        unsub();
      }
    });

    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; bookId?: string; topicId?: string } | null;
      if (data?.type === 'STUDY_REMINDER_CLICK' && data.bookId && data.topicId) {
        handleOpenSuggestedTopic(data.bookId, data.topicId);
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      active = false;
      unsubFcm?.();
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [handleOpenSuggestedTopic]);

  // Handle initial notification deep-link query (?bookId=...&topicId=...)
  useEffect(() => {
    if (deepLinkHandledRef.current || displayedBooks.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const linkBookId = params.get('bookId');
    const linkTopicId = params.get('topicId');
    if (linkBookId && linkTopicId) {
      deepLinkHandledRef.current = true;
      handleOpenSuggestedTopic(linkBookId, linkTopicId);
    }
  }, [displayedBooks, handleOpenSuggestedTopic]);

  const persistReminderPrefs = useCallback(
    async (next: StudyReminderPrefs) => {
      const savedLocal = saveStudyReminderPrefsLocal(next);
      setReminderPrefs(savedLocal);
      if (firebaseUser) {
        await saveStudyReminderPrefs({
          uid: firebaseUser.uid,
          prefs: savedLocal,
          language,
          existingCreatedAt: reminderCreatedAtRef.current,
        });
      }
      return savedLocal;
    },
    [firebaseUser, language]
  );

  const handleEnablePushReminders = async (preferredTime: string) => {
    const result = await registerFcmPushNotifications();
    if (result.swRegistration) {
      swRegistrationRef.current = result.swRegistration;
    }
    const nextPrefs: StudyReminderPrefs = {
      ...reminderPrefs,
      enabled: result.permission === 'granted',
      preferredTime: sanitizeReminderTime(preferredTime),
      timezone: reminderPrefs.timezone || detectLocalTimezone(),
      fcmToken: result.fcmToken || reminderPrefs.fcmToken,
      deliveryMode: result.deliveryMode,
    };
    await persistReminderPrefs(nextPrefs);
    return {
      permission: result.permission,
      vapidMissing: result.vapidMissing,
      deliveryMode: result.deliveryMode,
    };
  };

  const handleUpdateReminderSchedule = async (next: Partial<StudyReminderPrefs>) => {
    const merged: StudyReminderPrefs = {
      ...reminderPrefs,
      ...next,
      preferredTime: sanitizeReminderTime(next.preferredTime ?? reminderPrefs.preferredTime),
      timezone: next.timezone || reminderPrefs.timezone || detectLocalTimezone(),
    };
    await persistReminderPrefs(merged);
  };

  const triggerPersonalizedReminder = useCallback(async () => {
    const reminder = buildPersonalizedStudyReminder({
      goal: activeDailyGoal,
      lessons: activeLessons,
      books: displayedBooks,
      streak: activeStreak,
      todayTrackedMinutes: loadTodayStudyMinutes(),
      passingScore,
      language,
    });

    const result = await dispatchPersonalizedStudyReminder({
      fcmToken: reminderPrefs.fcmToken,
      reminder,
      swRegistration: swRegistrationRef.current,
      onInAppFallback: setActiveToast,
    });

    const updated: StudyReminderPrefs = {
      ...reminderPrefs,
      lastReminderTitle: reminder.title,
      lastReminderBody: reminder.body,
      lastSentDateKey: toLocalDateKey(new Date()),
    };
    await persistReminderPrefs(updated);
    return result;
  }, [
    activeDailyGoal,
    activeLessons,
    displayedBooks,
    activeStreak,
    passingScore,
    language,
    reminderPrefs,
    persistReminderPrefs,
  ]);

  // Foreground daily reminder scheduler (runs every 60s when enabled)
  useEffect(() => {
    if (!reminderPrefs.enabled) return;

    const checkSchedule = () => {
      if (
        isReminderDueNow({
          enabled: reminderPrefs.enabled,
          preferredTime: reminderPrefs.preferredTime,
          lastSentDateKey: reminderPrefs.lastSentDateKey,
        })
      ) {
        void triggerPersonalizedReminder();
      }
    };

    checkSchedule();
    const timer = window.setInterval(checkSchedule, 60 * 1000);
    return () => window.clearInterval(timer);
  }, [
    reminderPrefs.enabled,
    reminderPrefs.preferredTime,
    reminderPrefs.lastSentDateKey,
    triggerPersonalizedReminder,
  ]);

  return (
    <div
      className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 transition-colors duration-150 pb-20 md:pb-12"
      data-auth-ready={String(authReady)}
      data-lang={language}
      data-theme={theme}
    >
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setAutoStartVoice(false);
          setActiveTab(tab);
        }}
        language={language}
        onChangeLanguage={handleLanguageChange}
        theme={theme}
        onChangeTheme={handleThemeChange}
        isAdmin={isAdmin}
        t={t}
      />

      {activeToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="study-reminder-toast"
          className="fixed top-20 right-4 z-50 w-[min(92vw,380px)] rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg p-4 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BellRing className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <p className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                {activeToast.title}
              </p>
            </div>
            <button
              type="button"
              aria-label={t.reminderToastDismiss}
              onClick={() => setActiveToast(null)}
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {activeToast.body}
          </p>
          {activeToast.bookId && activeToast.topicId && (
            <button
              type="button"
              onClick={() =>
                handleOpenSuggestedTopic(activeToast.bookId!, activeToast.topicId!)
              }
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>{t.reminderOpenTopicBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {isPreviewMode && !firebaseUser && (
        <div className="bg-blue-600/10 border-b border-blue-600/20 px-4 py-2 text-center text-xs font-medium text-blue-700 dark:text-blue-300">
          {t.demoPreviewBadge}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'home' && (
          <HomePage
            isAuthenticated={Boolean(firebaseUser)}
            isPreviewMode={isPreviewMode}
            profile={profile}
            streak={activeStreak}
            language={language}
            books={displayedBooks}
            lessons={activeLessons}
            settings={settings}
            passingScore={passingScore}
            onNavigate={setActiveTab}
            onOpenLesson={handleOpenLesson}
            onGoogleSignIn={handleGoogleSignIn}
            onAppleSignIn={handleAppleSignIn}
            onEnterPreview={() => setIsPreviewMode(true)}
            loadingProvider={loadingProvider}
            authError={authError}
            t={t}
          />
        )}

        {activeTab === 'books' && (
          <MyBooksPage
            uid={firebaseUser?.uid || null}
            isPreviewMode={isPreviewMode}
            books={displayedBooks}
            language={language}
            onOpenLesson={(b, tid) => handleOpenLesson(b, tid, false)}
            onLocalPreviewUpload={(b) =>
              setPreviewBooks((prev) => [b, ...prev.filter((x) => x.bookId !== b.bookId)])
            }
            onLocalPreviewDelete={(id) =>
              setPreviewBooks((prev) => prev.filter((x) => x.bookId !== id))
            }
            t={t}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonsPage
            uid={firebaseUser?.uid || null}
            isPreviewMode={isPreviewMode}
            profile={profile}
            books={displayedBooks}
            selectedBookId={selectedBookId}
            selectedTopicId={selectedTopicId}
            autoStartVoice={autoStartVoice}
            language={language}
            passingScore={passingScore}
            onSelectBookTopic={(bId, tId) => {
              setSelectedBookId(bId);
              setSelectedTopicId(tId);
              setAutoStartVoice(false);
            }}
            onGoToBooks={() => setActiveTab('books')}
            onMasteryAchieved={handleMasteryAchieved}
            allLessons={activeLessons}
            previewLessons={previewLessons}
            onPreviewLessonUpdate={(nextLesson) =>
              setPreviewLessons((prev) => ({
                ...prev,
                [nextLesson.topicId]: nextLesson,
              }))
            }
            t={t}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            isAuthenticated={Boolean(firebaseUser)}
            isPreviewMode={isPreviewMode}
            isAdmin={isAdmin}
            profile={profile}
            streak={activeStreak}
            dailyGoal={activeDailyGoal}
            onSaveDailyGoal={handleSaveDailyGoal}
            reminderPrefs={reminderPrefs}
            onEnablePushReminders={handleEnablePushReminders}
            onUpdateReminderSchedule={handleUpdateReminderSchedule}
            onSendTestReminder={triggerPersonalizedReminder}
            onOpenSuggestedTopic={handleOpenSuggestedTopic}
            passingScore={passingScore}
            lessons={activeLessons}
            books={displayedBooks}
            settings={settings}
            language={language}
            theme={theme}
            onChangeLanguage={handleLanguageChange}
            onChangeTheme={handleThemeChange}
            onGoogleSignIn={handleGoogleSignIn}
            onAppleSignIn={handleAppleSignIn}
            onSignOut={handleSignOut}
            onEnterPreview={() => setIsPreviewMode(true)}
            onOpenAdmin={() => setActiveTab('admin')}
            loadingProvider={loadingProvider}
            authError={authError}
            t={t}
          />
        )}

        {activeTab === 'admin' && isAdmin && firebaseUser && (
          <AdminPage adminUid={firebaseUser.uid} settings={settings} t={t} />
        )}
      </main>
    </div>
  );
};

export default App;
