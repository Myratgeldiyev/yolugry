'use client';
import { notifyDevice } from '@/services/notifications/api';
import { FIREBASE_CONFIG, FIREBASE_VAPID_KEY, pushConfigured } from './config';

// Remember what was registered so a page load does not re-post the token.
const STORAGE_KEY = 'pushDevice';

export const pushSupported = (): boolean =>
  pushConfigured() &&
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'Notification' in window;

const fcmToken = async (): Promise<string | null> => {
  const [{ initializeApp, getApps }, messaging] = await Promise.all([
    import('firebase/app'),
    import('firebase/messaging'),
  ]);
  if (!(await messaging.isSupported())) return null;
  const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
  const registration = await navigator.serviceWorker.register(
    '/firebase-messaging-sw.js',
  );
  return messaging.getToken(messaging.getMessaging(app), {
    vapidKey: FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
};

const register = async (token: string, locale: string, active: boolean) => {
  const data = new FormData();
  data.append('registration_id', token);
  data.append('type', 'web');
  data.append('name', navigator.userAgent.slice(0, 100));
  data.append('language', locale);
  data.append('active', String(active));
  await notifyDevice(data);
};

/**
 * Register this browser for push. Asks for permission only when `ask` is set
 * (from a click); otherwise it just refreshes an existing registration.
 */
export const enablePush = async (locale: string, ask = false) => {
  if (!pushSupported()) return false;
  if (Notification.permission === 'default' && ask) {
    await Notification.requestPermission();
  }
  if (Notification.permission !== 'granted') return false;
  const token = await fcmToken();
  if (!token) return false;
  const saved = `${token}|${locale}`;
  if (localStorage.getItem(STORAGE_KEY) !== saved) {
    await register(token, locale, true);
    localStorage.setItem(STORAGE_KEY, saved);
  }
  return true;
};

/** Stop pushes to this browser; call before the session is cleared. */
export const disablePush = async () => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
  if (!saved) return;
  const [token, locale] = saved.split('|');
  await register(token, locale, false);
};
