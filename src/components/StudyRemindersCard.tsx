import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Clock,
  Send,
} from 'lucide-react';
import { loadTodayStudyMinutes } from '../lib/dailyGoal';
import {
  buildPersonalizedStudyReminder,
  sanitizeReminderTime,
  type StudyReminderPrefs,
} from '../lib/studyReminders';
import type { StreakState } from '../lib/streak';
import type { TranslationDictionary } from '../lib/i18n';
import type {
  AppLanguage,
  BookRecord,
  DailyLearningGoal,
  LessonSession,
} from '../types';

interface StudyRemindersCardProps {
  prefs: StudyReminderPrefs;
  goal: DailyLearningGoal;
  lessons: LessonSession[];
  books: BookRecord[];
  streak?: Partial<StreakState> | null;
  passingScore?: number;
  language: AppLanguage;
  onEnablePush: (preferredTime: string) => Promise<{
    permission: NotificationPermission | 'unsupported';
    vapidMissing: boolean;
    deliveryMode: 'fcm' | 'browser_push' | 'none';
  }>;
  onUpdateSchedule: (next: Partial<StudyReminderPrefs>) => Promise<void> | void;
  onSendTestReminder: () => Promise<{
    delivered: boolean;
    channel: 'fcm' | 'browser_push' | 'in_app';
  }>;
  onOpenSuggestedTopic?: (bookId: string, topicId: string) => void;
  t: TranslationDictionary;
}

export const StudyRemindersCard: React.FC<StudyRemindersCardProps> = ({
  prefs,
  goal,
  lessons,
  books,
  streak,
  passingScore = 95,
  language,
  onEnablePush,
  onUpdateSchedule,
  onSendTestReminder,
  onOpenSuggestedTopic,
  t,
}) => {
  const [enabling, setEnabling] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [vapidHintVisible, setVapidHintVisible] = useState(false);

  const browserPermission: NotificationPermission | 'unsupported' =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';

  const reminderPreview = useMemo(
    () =>
      buildPersonalizedStudyReminder({
        goal,
        lessons,
        books,
        streak,
        todayTrackedMinutes: loadTodayStudyMinutes(),
        passingScore,
        language,
      }),
    [goal, lessons, books, streak, passingScore, language]
  );

  const handleToggleEnable = async () => {
    setErrorMsg(null);
    setFeedback(null);
    if (prefs.enabled) {
      await onUpdateSchedule({ enabled: false });
      return;
    }

    setEnabling(true);
    try {
      const res = await onEnablePush(sanitizeReminderTime(prefs.preferredTime));
      if (res.permission === 'denied') {
        setErrorMsg(t.reminderPermissionDenied);
      } else if (res.vapidMissing && res.deliveryMode === 'browser_push') {
        setVapidHintVisible(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to enable push notifications.');
    } finally {
      setEnabling(false);
    }
  };

  const handleTimeChange = (nextTime: string) => {
    const clean = sanitizeReminderTime(nextTime);
    void onUpdateSchedule({ preferredTime: clean });
  };

  const handleTest = async () => {
    setErrorMsg(null);
    setFeedback(null);
    setSendingTest(true);
    try {
      const result = await onSendTestReminder();
      setFeedback(
        result.channel === 'fcm'
          ? t.reminderSentFcmFeedback
          : t.reminderSentBrowserFeedback
      );
      window.setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send test reminder.');
    } finally {
      setSendingTest(false);
    }
  };

  const statusMeta = (() => {
    if (browserPermission === 'denied') {
      return {
        label: t.reminderStatusBlocked,
        icon: <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />,
        className: 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/60',
      };
    }
    if (prefs.enabled && prefs.deliveryMode === 'fcm') {
      return {
        label: t.reminderStatusFcm,
        icon: <BellRing className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
        className: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60',
      };
    }
    if (prefs.enabled && prefs.deliveryMode === 'browser_push') {
      return {
        label: t.reminderStatusBrowser,
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />,
        className: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/60',
      };
    }
    return {
      label: t.reminderStatusOff,
      icon: <BellOff className="w-3.5 h-3.5 text-zinc-500 shrink-0" />,
      className: 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800',
    };
  })();

  return (
    <section
      data-testid="study-reminders-card"
      aria-label={t.reminderTitle}
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
              {t.reminderTitle}
            </h2>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {t.reminderSubtitle}
          </p>
        </div>

        <span
          data-testid="reminder-status-badge"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium self-start sm:self-auto whitespace-nowrap ${statusMeta.className}`}
        >
          {statusMeta.icon}
          <span>{statusMeta.label}</span>
        </span>
      </div>

      {/* Schedule Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4 space-y-1.5">
          <label
            htmlFor="reminder-time-input"
            className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            {t.reminderTimeLabel}
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reminder-time-input"
              data-testid="reminder-time-input"
              type="time"
              value={sanitizeReminderTime(prefs.preferredTime)}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 font-mono text-sm tabular-nums text-zinc-950 dark:text-white"
            />
          </div>
        </div>

        <div className="md:col-span-8 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="toggle-push-reminders-btn"
            disabled={enabling}
            onClick={() => void handleToggleEnable()}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
              prefs.enabled
                ? 'border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60'
            }`}
          >
            {prefs.enabled ? (
              <>
                <BellOff className="w-4 h-4" />
                <span>{t.reminderDisableBtn}</span>
              </>
            ) : (
              <>
                <BellRing className="w-4 h-4" />
                <span>{enabling ? '...' : t.reminderEnableBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="send-test-reminder-btn"
            disabled={sendingTest}
            onClick={() => void handleTest()}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-60 text-sm font-medium text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{sendingTest ? t.reminderSendingBtn : t.reminderTestBtn}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {errorMsg}
        </p>
      )}
      {feedback && (
        <p data-testid="reminder-feedback" className="text-xs text-emerald-600 dark:text-emerald-400">
          {feedback}
        </p>
      )}
      {vapidHintVisible && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.reminderVapidHint}</p>
      )}

      {/* Live Personalized Notification Payload Preview */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            {t.reminderPreviewLabel}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
            {sanitizeReminderTime(prefs.preferredTime)} · {prefs.timezone}
          </span>
        </div>

        <p
          data-testid="reminder-preview-title"
          className="text-sm font-semibold text-zinc-950 dark:text-white"
        >
          {reminderPreview.title}
        </p>
        <p
          data-testid="reminder-preview-body"
          className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed"
        >
          {reminderPreview.body}
        </p>

        {reminderPreview.targetBookId &&
          reminderPreview.targetTopicId &&
          onOpenSuggestedTopic && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenSuggestedTopic(
                    reminderPreview.targetBookId!,
                    reminderPreview.targetTopicId!
                  )
                }
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{t.reminderOpenTopicBtn}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
      </div>
    </section>
  );
};
