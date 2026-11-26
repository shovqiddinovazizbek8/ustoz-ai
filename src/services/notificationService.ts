import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { getToken, onMessage, type MessagePayload } from 'firebase/messaging';
import {
  db,
  getMessagingIfSupported,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  detectLocalTimezone,
  sanitizeReminderTime,
  type PersonalizedStudyReminder,
  type StudyReminderPrefs,
} from '../lib/studyReminders';
import type { AppLanguage, StudyReminderSubscription } from '../types';

export interface ForegroundNotificationPayload {
  title: string;
  body: string;
  bookId?: string;
  topicId?: string;
}

export interface FcmRegistrationResult {
  permission: NotificationPermission | 'unsupported';
  fcmToken: string;
  deliveryMode: 'fcm' | 'browser_push' | 'none';
  swRegistration: ServiceWorkerRegistration | null;
  vapidMissing: boolean;
}

export interface ReminderDispatchResult {
  delivered: boolean;
  channel: 'fcm' | 'browser_push' | 'in_app';
  messageId?: string | null;
}

export function subscribeStudyReminderPrefs(
  uid: string,
  onData: (sub: StudyReminderSubscription | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `studyReminders/${uid}`;
  return onSnapshot(
    doc(db, 'studyReminders', uid),
    (snap) => {
      onData(snap.exists() ? (snap.data() as StudyReminderSubscription) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveStudyReminderPrefs(params: {
  uid: string;
  prefs: StudyReminderPrefs;
  language: AppLanguage;
  existingCreatedAt?: unknown;
}): Promise<void> {
  const { uid, prefs, language, existingCreatedAt } = params;
  const path = `studyReminders/${uid}`;

  const payload: StudyReminderSubscription = {
    uid,
    enabled: Boolean(prefs.enabled),
    preferredTime: sanitizeReminderTime(prefs.preferredTime),
    timezone: (prefs.timezone || detectLocalTimezone()).slice(0, 64),
    language,
    deliveryMode: prefs.deliveryMode,
    createdAt: existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (prefs.fcmToken) {
    payload.fcmToken = prefs.fcmToken.slice(0, 512);
  }
  if (prefs.lastReminderTitle) {
    payload.lastReminderTitle = prefs.lastReminderTitle.slice(0, 160);
  }
  if (prefs.lastReminderBody) {
    payload.lastReminderBody = prefs.lastReminderBody.slice(0, 400);
  }
  if (prefs.lastSentDateKey && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(prefs.lastSentDateKey)) {
    payload.lastSentDateKey = prefs.lastSentDateKey;
  }

  try {
    await setDoc(doc(db, 'studyReminders', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getActiveMessagingSwRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    return await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    });
  } catch {
    return null;
  }
}

export async function registerFcmPushNotifications(
  vapidKeyOverride?: string
): Promise<FcmRegistrationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      permission: 'unsupported',
      fcmToken: '',
      deliveryMode: 'none',
      swRegistration: null,
      vapidMissing: false,
    };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return {
      permission,
      fcmToken: '',
      deliveryMode: 'none',
      swRegistration: null,
      vapidMissing: false,
    };
  }

  const swRegistration = await getActiveMessagingSwRegistration();
  const messaging = await getMessagingIfSupported();
  const vapidKey = String(
    vapidKeyOverride ?? import.meta.env.VITE_FIREBASE_VAPID_KEY ?? ''
  ).trim();

  if (!messaging || !swRegistration) {
    return {
      permission,
      fcmToken: '',
      deliveryMode: 'browser_push',
      swRegistration,
      vapidMissing: !vapidKey,
    };
  }

  try {
    const token = await getToken(
      messaging,
      vapidKey
        ? { vapidKey, serviceWorkerRegistration: swRegistration }
        : { serviceWorkerRegistration: swRegistration }
    );
    if (token) {
      return {
        permission,
        fcmToken: token,
        deliveryMode: 'fcm',
        swRegistration,
        vapidMissing: false,
      };
    }
  } catch {
    // Gracefully fall back to browser Service Worker push when VAPID key isn't provisioned yet
  }

  return {
    permission,
    fcmToken: '',
    deliveryMode: 'browser_push',
    swRegistration,
    vapidMissing: !vapidKey,
  };
}

export async function listenForegroundFcmMessages(
  onPayload: (payload: ForegroundNotificationPayload) => void
): Promise<() => void> {
  const messaging = await getMessagingIfSupported();
  if (!messaging) return () => {};
  try {
    return onMessage(messaging, (raw: MessagePayload) => {
      const title =
        raw.notification?.title || raw.data?.title || 'Ustoz AI Study Reminder';
      const body = raw.notification?.body || raw.data?.body || '';
      onPayload({
        title,
        body,
        bookId: raw.data?.bookId,
        topicId: raw.data?.topicId,
      });
    });
  } catch {
    return () => {};
  }
}

export async function dispatchPersonalizedStudyReminder(params: {
  fcmToken?: string;
  reminder: PersonalizedStudyReminder;
  swRegistration?: ServiceWorkerRegistration | null;
  onInAppFallback?: (payload: ForegroundNotificationPayload) => void;
}): Promise<ReminderDispatchResult> {
  const { fcmToken = '', reminder, swRegistration, onInAppFallback } = params;

  if (fcmToken) {
    try {
      const res = await fetch('/api/notifications/send-fcm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fcmToken,
          title: reminder.title,
          body: reminder.body,
          bookId: reminder.targetBookId || '',
          topicId: reminder.targetTopicId || '',
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          delivered?: boolean;
          messageId?: string | null;
        };
        if (data.delivered) {
          return {
            delivered: true,
            channel: 'fcm',
            messageId: data.messageId ?? null,
          };
        }
      }
    } catch {
      // Fall through to local service worker / browser notification below
    }
  }

  const notificationOptions: NotificationOptions = {
    body: reminder.body,
    tag: 'ustoz-study-reminder',
    data: {
      bookId: reminder.targetBookId || '',
      topicId: reminder.targetTopicId || '',
    },
  };

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const activeSw = swRegistration ?? (await getActiveMessagingSwRegistration());
      if (activeSw && typeof activeSw.showNotification === 'function') {
        await activeSw.showNotification(reminder.title, notificationOptions);
        onInAppFallback?.({
          title: reminder.title,
          body: reminder.body,
          bookId: reminder.targetBookId || undefined,
          topicId: reminder.targetTopicId || undefined,
        });
        return { delivered: true, channel: 'browser_push' };
      }
      new Notification(reminder.title, notificationOptions);
      onInAppFallback?.({
        title: reminder.title,
        body: reminder.body,
        bookId: reminder.targetBookId || undefined,
        topicId: reminder.targetTopicId || undefined,
      });
      return { delivered: true, channel: 'browser_push' };
    } catch {
      // Fall back to in-app foreground toast
    }
  }

  onInAppFallback?.({
    title: reminder.title,
    body: reminder.body,
    bookId: reminder.targetBookId || undefined,
    topicId: reminder.targetTopicId || undefined,
  });
  return { delivered: true, channel: 'in_app' };
}
