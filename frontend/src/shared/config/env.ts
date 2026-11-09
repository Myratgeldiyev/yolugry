// Single place for deployment URLs. Values come from NEXT_PUBLIC_* env vars
// (see .env.example); defaults match local docker compose.
const trimSlash = (url: string) => url.replace(/\/+$/, '');

export const API_URL = trimSlash(
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000',
);
/** Base for REST calls, e.g. `${API_V1}/trips`. */
export const API_V1 = `${API_URL}/api/v1`;

export const WS_URL = trimSlash(
  process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8000',
);
export const SITE_URL = trimSlash(
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
);

export const notificationsSocketUrl = (token: string | null | undefined) =>
  `${WS_URL}/ws/notifications?access_token=${token ?? ''}`;
