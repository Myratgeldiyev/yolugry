import { refreshTokens } from '@/services/auth/api';
import { routing } from '@/i18n/routing';
import { IRefreshToken } from '@/services/auth/interfaces';
import {
  clearSession,
  getStoredRefreshToken,
  saveSession,
} from '@/shared/lib/auth/session';
import { getAccessToken } from '@/shared/lib/cookies/token';

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

interface FetchError {
  status: number;
  message: string;
}

// Refresh tokens rotate: the old one is blacklisted on first use. When several
// requests get 401 at once they must share one refresh, or all but the first
// would fail and log the user out.
let refreshInFlight: Promise<IRefreshToken | null> | null = null;

const refreshOnce = (): Promise<IRefreshToken | null> => {
  if (!refreshInFlight) {
    const refresh = getStoredRefreshToken();
    refreshInFlight = (refresh ? refreshTokens(refresh) : Promise.reject())
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
};

/**
 * Renew the access token outside a request (the notification socket). Returns
 * the new access token, or null after dropping a session that cannot be renewed.
 */
export const refreshSession = async (): Promise<string | null> => {
  const tokens = await refreshOnce();
  if (tokens) saveSession(tokens);
  else clearSession();
  return tokens?.access ?? null;
};

// Callers that do not pass a locale still get data in the page's language:
// the locale is the first segment of the URL (/ru/..., /tk/...).
const pageLocale = (): string => {
  if (typeof window === 'undefined') return routing.defaultLocale;
  const segment = window.location.pathname.split('/')[1];
  return (routing.locales as readonly string[]).includes(segment)
    ? segment
    : routing.defaultLocale;
};

const fetchRequest = async <T>(
  url: string,
  options: FetchOptions = {},
  requiresAuth: boolean = false,
  locale: string = pageLocale(),
): Promise<T> => {
  const accessToken = getAccessToken();

  if (requiresAuth && !accessToken) {
    throw new Error('Authorization required, but no access token found.');
  }

  const defaultHeaders: Record<string, string> = {
    'Accept-Language': locale,
  };

  const authHeaders = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};

  const headers = {
    ...defaultHeaders,
    ...authHeaders,
    ...options.headers,
  } as HeadersInit;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Try one silent refresh, then retry the original request once.
      // If that is impossible, drop the dead session and retry anonymously so
      // public endpoints still work.
      const tokens = await refreshOnce();
      if (tokens) {
        saveSession(tokens);
      } else {
        clearSession();
        if (!accessToken) {
          throw { status: 401, message: await extractErrorMessage(response) };
        }
      }
      const retryResponse = await fetch(url, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...(tokens ? { Authorization: `Bearer ${tokens.access}` } : {}),
          ...options.headers,
        } as HeadersInit,
      });
      if (!retryResponse.ok) {
        throw {
          status: retryResponse.status,
          message: await extractErrorMessage(retryResponse),
        };
      }
      return parseBody<T>(retryResponse);
    }

    if (!response.ok) {
      throw {
        status: response.status,
        message: await extractErrorMessage(response),
      };
    }

    return parseBody<T>(response);
  } catch (error: any) {
    console.error('Fetch error:', error);
    if (error.status && error.message) {
      throw error;
    } else {
      throw { status: 0, message: 'Network error' };
    }
  }
};

// 204 No Content (e.g. DELETE) has no JSON body.
const parseBody = async <T>(response: Response): Promise<T> =>
  (response.status === 204 ? undefined : await response.json()) as T;

const extractErrorMessage = async (response: Response): Promise<string> => {
  try {
    const errorData = await response.json();
    return errorData.message || 'Something went wrong';
  } catch {
    return 'Something went wrong';
  }
};

export default fetchRequest;
