import {
  FIREBASE_CONFIG,
  FIREBASE_SDK_VERSION,
  pushConfigured,
} from '@/shared/lib/push/config';

// The FCM service worker must live at the site root and cannot read env
// vars, so it is generated here with the config baked in. FCM shows the
// notification itself; clicking it opens `webpush.fcm_options.link`.
export const dynamic = 'force-static';

export function GET() {
  const sdk = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
  const body = pushConfigured()
    ? `importScripts('${sdk}/firebase-app-compat.js', '${sdk}/firebase-messaging-compat.js');
firebase.initializeApp(${JSON.stringify(FIREBASE_CONFIG)});
firebase.messaging();
`
    : '// Push is not configured.\n';
  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}
