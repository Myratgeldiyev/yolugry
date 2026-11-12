// Firebase web config for FCM push. Push stays off until every value is set
// (see docs/DEPLOY.md); the in-app socket works without it.
export const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
};
export const FIREBASE_VAPID_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ?? '';
/** Must match the SDK version in package.json. */
export const FIREBASE_SDK_VERSION = '13.1.0';

export const pushConfigured = (): boolean =>
  Object.values(FIREBASE_CONFIG).every(Boolean) && !!FIREBASE_VAPID_KEY;
