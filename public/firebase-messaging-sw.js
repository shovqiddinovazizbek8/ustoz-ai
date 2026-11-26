/* eslint-disable no-undef */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
  importScripts('/api/messaging-sw-config.js');

  if (
    typeof firebase !== 'undefined' &&
    self.__FIREBASE_WEB_CONFIG__ &&
    self.__FIREBASE_WEB_CONFIG__.projectId &&
    self.__FIREBASE_WEB_CONFIG__.messagingSenderId
  ) {
    if (!firebase.apps || firebase.apps.length === 0) {
      firebase.initializeApp(self.__FIREBASE_WEB_CONFIG__);
    }
    const messaging = firebase.messaging();
    messaging.onBackgroundMessage((payload) => {
      const title =
        (payload.notification && payload.notification.title) ||
        (payload.data && payload.data.title) ||
        'Ustoz AI Study Reminder';
      const body =
        (payload.notification && payload.notification.body) ||
        (payload.data && payload.data.body) ||
        'Time to review your daily goal and SRS schedule.';
      const bookId = (payload.data && payload.data.bookId) || '';
      const topicId = (payload.data && payload.data.topicId) || '';

      return self.registration.showNotification(title, {
        body,
        tag: 'ustoz-study-reminder',
        renotify: true,
        data: { bookId, topicId },
      });
    });
  }
} catch {
  // Fallback cleanly to standard Service Worker notificationclick handling when offline
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const bookId = data.bookId || '';
  const topicId = data.topicId || '';
  const params = new URLSearchParams();
  if (bookId) params.set('bookId', bookId);
  if (topicId) params.set('topicId', topicId);
  const query = params.toString();
  const targetUrl = query ? `/?${query}` : '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'STUDY_REMINDER_CLICK',
            bookId,
            topicId,
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
