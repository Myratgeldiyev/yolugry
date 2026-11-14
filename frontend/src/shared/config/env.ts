// Single place for deployment URLs. Values come from NEXT_PUBLIC_* env vars
// (see .env.example); defaults match local docker compose.
const trimSlash = (url: string) => url.replace(/\/+$/, '');

const PUBLIC_API_URL = trimSlash(
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000',
);

// Server-side rendering may reach the API on a different host than the
// browser does (inside docker compose it is http://backend:8000).
export const API_URL =
  typeof window === 'undefined' && process.env.API_INTERNAL_URL
    ? trimSlash(process.env.API_INTERNAL_URL)
    : PUBLIC_API_URL;
/** Base for REST calls, e.g. `${API_V1}/trips`. */
export const API_V1 = `${API_URL}/api/v1`;

export const WS_URL = trimSlash(
  process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8000',
);
export const SITE_URL = trimSlash(
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
);

/** Notification texts arrive in `locale`. */
export const notificationsSocketUrl = (token: string, locale: string) =>
  `${WS_URL}/ws/notifications?access_token=${encodeURIComponent(token)}&lang=${locale}`;

export const chatSocketUrl = (id: string, token: string, locale: string) =>
  `${WS_URL}/ws/chat/${id}?access_token=${encodeURIComponent(token)}&lang=${locale}`;

/** OAuth web client ID for "Sign in with Google"; the button hides when empty. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';

/** Show the one-click demo login buttons (the API must have DEMO_MODE on). */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';

/** Sentry project DSN for browser errors; monitoring is off when empty. */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN ?? '';
