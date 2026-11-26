import React, { useState } from 'react';
import { Check, Copy, ExternalLink, LogOut, Send, Shield } from 'lucide-react';
import { AuthPanel } from '../components/AuthPanel';
import { DailyGoalCard } from '../components/DailyGoalCard';
import { PeerComparisonSection } from '../components/PeerComparisonSection';
import { ProgressChartsSection } from '../components/ProgressChartsSection';
import { StreakCard } from '../components/StreakCard';
import { StudyRemindersCard } from '../components/StudyRemindersCard';
import { getEffectivePlan } from '../lib/promotion';
import type { StreakState } from '../lib/streak';
import type { StudyReminderPrefs } from '../lib/studyReminders';
import { LANGUAGE_OPTIONS, type TranslationDictionary } from '../lib/i18n';
import { submitProContactRequest } from '../services/userService';
import type {
  AppLanguage,
  BookRecord,
  DailyLearningGoal,
  LessonSession,
  PlatformSettings,
  ThemeMode,
  UserProfile,
} from '../types';

interface ProfilePageProps {
  isAuthenticated: boolean;
  isPreviewMode: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  streak: Partial<StreakState> | null | undefined;
  dailyGoal: DailyLearningGoal;
  onSaveDailyGoal: (goal: DailyLearningGoal) => Promise<void> | void;
  reminderPrefs: StudyReminderPrefs;
  onEnablePushReminders: (preferredTime: string) => Promise<{
    permission: NotificationPermission | 'unsupported';
    vapidMissing: boolean;
    deliveryMode: 'fcm' | 'browser_push' | 'none';
  }>;
  onUpdateReminderSchedule: (next: Partial<StudyReminderPrefs>) => Promise<void> | void;
  onSendTestReminder: () => Promise<{
    delivered: boolean;
    channel: 'fcm' | 'browser_push' | 'in_app';
  }>;
  onOpenSuggestedTopic?: (bookId: string, topicId: string) => void;
  passingScore?: number;
  lessons: LessonSession[];
  books: BookRecord[];
  settings: PlatformSettings;
  language: AppLanguage;
  theme: ThemeMode;
  onChangeLanguage: (lang: AppLanguage) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onGoogleSignIn: () => Promise<void>;
  onAppleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onEnterPreview: () => void;
  onOpenAdmin: () => void;
  loadingProvider: 'google' | 'apple' | null;
  authError: string | null;
  t: TranslationDictionary;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  isAuthenticated,
  isPreviewMode,
  isAdmin,
  profile,
  streak,
  dailyGoal,
  onSaveDailyGoal,
  reminderPrefs,
  onEnablePushReminders,
  onUpdateReminderSchedule,
  onSendTestReminder,
  onOpenSuggestedTopic,
  passingScore = 95,
  lessons,
  books,
  settings,
  language,
  theme,
  onChangeLanguage,
  onChangeTheme,
  onGoogleSignIn,
  onAppleSignIn,
  onSignOut,
  onEnterPreview,
  onOpenAdmin,
  loadingProvider,
  authError,
  t,
}) => {
  const [copied, setCopied] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'pro_monthly' | 'pro_yearly'>('pro_monthly');
  const [requestNote, setRequestNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  if (!isAuthenticated || !profile) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-950 dark:text-white">{t.profileTitle}</h1>
          {isPreviewMode && (
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {t.demoPreviewBadge}
            </p>
          )}
        </div>

        {isPreviewMode && (
          <StreakCard streak={streak} language={language} passingScore={passingScore} t={t} />
        )}
        {isPreviewMode && (
          <DailyGoalCard
            goal={dailyGoal}
            onSaveGoal={onSaveDailyGoal}
            lessons={lessons}
            streak={streak}
            passingScore={passingScore}
            language={language}
            t={t}
          />
        )}
        {isPreviewMode && (
          <StudyRemindersCard
            prefs={reminderPrefs}
            goal={dailyGoal}
            lessons={lessons}
            books={books}
            streak={streak}
            passingScore={passingScore}
            language={language}
            onEnablePush={onEnablePushReminders}
            onUpdateSchedule={onUpdateReminderSchedule}
            onSendTestReminder={onSendTestReminder}
            onOpenSuggestedTopic={onOpenSuggestedTopic}
            t={t}
          />
        )}
        {isPreviewMode && (
          <ProgressChartsSection
            lessons={lessons}
            books={books}
            streak={streak}
            passingScore={passingScore}
            language={language}
            t={t}
          />
        )}
        {isPreviewMode && (
          <PeerComparisonSection
            uid={profile?.uid || null}
            isPreviewMode={isPreviewMode}
            lessons={lessons}
            books={books}
            passingScore={passingScore}
            t={t}
          />
        )}

        <AuthPanel
          onGoogleSignIn={onGoogleSignIn}
          onAppleSignIn={onAppleSignIn}
          onEnterPreview={onEnterPreview}
          hidePreviewLink={isPreviewMode}
          loadingProvider={loadingProvider}
          authError={authError}
          t={t}
        />

        {isPreviewMode && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                {t.accountInfoTitle}
              </h2>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="preview-profile-language"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                  >
                    {t.languageLabel}
                  </label>
                  <select
                    id="preview-profile-language"
                    value={language}
                    onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {t.themeLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeTheme(mode)}
                        className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                          theme === mode
                            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {mode === 'light'
                          ? t.themeLight
                          : mode === 'dark'
                            ? t.themeDark
                            : t.themeSystem}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
              <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                {t.plansCompareTitle}
              </h2>
              <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                    {t.planFree}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-zinc-500">
                    {t.unlimitedBooksLabel} · {settings.freeMaxVoiceMinutes}m
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.freePlanDesc}</p>
              </div>

              <div className="p-3.5 rounded-lg border border-blue-600/40 dark:border-blue-500/40 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {t.planPro}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    ${settings.proMonthlyPriceUsd}/mo · ${settings.proYearlyPriceUsd}/yr
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {t.proPlanDesc} ({t.unlimitedBooksLabel} · {settings.proMaxVoiceMinutes}m)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const effectivePlan = getEffectivePlan(profile);
  const promoDesc =
    profile.planSource === 'promo_top100'
      ? t.promoTop100Desc
      : profile.planSource === 'promo_top500'
        ? t.promoNext400Desc
        : t.promoStandardDesc;

  const cleanTelegram = settings.telegramUsername.replace(/^@+/, '').trim();
  const telegramMessage = `Hello! I would like to request Ustoz AI PRO (${selectedPlan === 'pro_yearly' ? 'Yearly' : 'Monthly'}). My 12-digit Public ID: ${profile.publicId}`;
  const telegramHref = cleanTelegram
    ? `https://t.me/${encodeURIComponent(cleanTelegram)}?text=${encodeURIComponent(telegramMessage)}`
    : null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(profile.publicId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleProRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setRequestError(null);
    setRequestSuccess(false);
    try {
      await submitProContactRequest(profile, selectedPlan, requestNote);
      setRequestSuccess(true);
      setRequestNote('');
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Failed to submit Pro request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-zinc-950 dark:text-white">{t.profileTitle}</h1>
          {isAdmin && (
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>{t.superAdminLabel} · {profile.email}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Shield className="w-4 h-4" />
              <span>{t.navAdmin}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>

      {/* Daily Mastery Streak */}
      <StreakCard streak={streak} language={language} passingScore={passingScore} t={t} />

      {/* Daily Learning Goal & Attainment Chart */}
      <DailyGoalCard
        goal={dailyGoal}
        onSaveGoal={onSaveDailyGoal}
        lessons={lessons}
        streak={streak}
        passingScore={passingScore}
        language={language}
        t={t}
      />

      {/* Push Study Reminders (FCM) */}
      <StudyRemindersCard
        prefs={reminderPrefs}
        goal={dailyGoal}
        lessons={lessons}
        books={books}
        streak={streak}
        passingScore={passingScore}
        language={language}
        onEnablePush={onEnablePushReminders}
        onUpdateSchedule={onUpdateReminderSchedule}
        onSendTestReminder={onSendTestReminder}
        onOpenSuggestedTopic={onOpenSuggestedTopic}
        t={t}
      />

      {/* Progress Charts (Recharts) */}
      <ProgressChartsSection
        lessons={lessons}
        books={books}
        streak={streak}
        passingScore={passingScore}
        language={language}
        t={t}
      />

      {/* Peer Comparison (Same Textbooks Average) */}
      <PeerComparisonSection
        uid={profile?.uid || null}
        isPreviewMode={isPreviewMode}
        lessons={lessons}
        books={books}
        passingScore={passingScore}
        t={t}
      />

      {/* Identity & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            {t.accountInfoTitle}
          </h2>

          {/* Permanent 12-Digit ID */}
          <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.publicIdLabel}</p>
              <p
                data-testid="user-public-id"
                className="text-xl font-mono font-semibold tracking-wider tabular-nums text-zinc-950 dark:text-white"
              >
                {profile.publicId}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyId()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.copiedId : t.copyId}</span>
            </button>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">Name</dt>
              <dd className="font-medium text-zinc-950 dark:text-white mt-0.5">
                {profile.displayName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">Email</dt>
              <dd className="font-medium text-zinc-950 dark:text-white mt-0.5 truncate">
                {profile.email || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">Provider</dt>
              <dd className="font-medium text-zinc-950 dark:text-white mt-0.5 capitalize">
                {profile.provider}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">Registration #</dt>
              <dd className="font-mono font-medium tabular-nums text-zinc-950 dark:text-white mt-0.5">
                #{profile.registrationNumber}
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-language"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {t.languageLabel}
              </label>
              <select
                id="profile-language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
                className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {t.themeLabel}
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeTheme(mode)}
                    className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                      theme === mode
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mode === 'light'
                      ? t.themeLight
                      : mode === 'dark'
                        ? t.themeDark
                        : t.themeSystem}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Subscription & First-500 Promo */}
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.currentPlanLabel}
            </h2>
            <span className="text-base font-bold text-blue-600 dark:text-blue-400">
              {effectivePlan === 'pro' ? t.planPro : t.planFree}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.promoStatusLabel}</p>
              <p className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">{promoDesc}</p>
            </div>

            {profile.planExpiresAt && (
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.planExpiresLabel}</p>
                <p className="font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {new Date(profile.planExpiresAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {t.plansCompareTitle}
            </h3>

            <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                  {t.planFree}
                </span>
                <span className="text-xs font-mono tabular-nums text-zinc-500">
                  {t.unlimitedBooksLabel} · {settings.freeMaxVoiceMinutes}m voice
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.freePlanDesc}</p>
            </div>

            <div className="p-3.5 rounded-lg border border-blue-600/40 dark:border-blue-500/40 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {t.planPro}
                </span>
                <span className="text-xs font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  ${settings.proMonthlyPriceUsd}/mo · ${settings.proYearlyPriceUsd}/yr
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t.proPlanDesc} ({t.unlimitedBooksLabel} · {settings.proMaxVoiceMinutes}m voice)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pro Request & Dynamic Telegram Contact */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            {t.requestProTitle}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.requestProSubtitle}</p>
        </div>

        <form onSubmit={(e) => void handleProRequest(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedPlan('pro_monthly')}
              className={`p-3.5 rounded-lg border text-left transition-colors ${
                selectedPlan === 'pro_monthly'
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/20'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.monthlyLabel}
              </p>
              <p className="text-xs font-mono tabular-nums text-zinc-500 mt-0.5">
                ${settings.proMonthlyPriceUsd} / month
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedPlan('pro_yearly')}
              className={`p-3.5 rounded-lg border text-left transition-colors ${
                selectedPlan === 'pro_yearly'
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/20'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.yearlyLabel}
              </p>
              <p className="text-xs font-mono tabular-nums text-zinc-500 mt-0.5">
                ${settings.proYearlyPriceUsd} / year
              </p>
            </button>
          </div>

          <label htmlFor="pro-request-note" className="sr-only">
            {t.requestNotePlaceholder}
          </label>
          <input
            id="pro-request-note"
            type="text"
            value={requestNote}
            onChange={(e) => setRequestNote(e.target.value)}
            placeholder={t.requestNotePlaceholder}
            className="w-full h-10 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white"
          />

          {requestError && (
            <p className="text-xs text-red-600 dark:text-red-400">{requestError}</p>
          )}
          {requestSuccess && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">{t.proRequestSent}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>{t.submitProRequest}</span>
            </button>

            {telegramHref ? (
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>{t.openTelegramBtn} (@{cleanTelegram})</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {t.telegramNotConfigured}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
