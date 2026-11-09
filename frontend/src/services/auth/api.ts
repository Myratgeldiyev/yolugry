import { API_V1 } from '@/shared/config/env';
import { ApiMessage, AuthTokens, IRefreshToken } from './interfaces';

/** Error thrown by auth calls; `message` comes from the API's {"message"} body. */
export class AuthError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

// Auth calls use plain fetch (not fetchRequest) so a 401 here can never
// trigger another token refresh.
const post = async <T>(
  path: string,
  body: object,
  locale = 'en',
): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_V1}/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': locale,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthError('Network error', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AuthError(
      data.message || 'Something went wrong',
      response.status,
      data.errors,
    );
  }
  return data as T;
};

export const login = (email: string, password: string, locale?: string) =>
  post<AuthTokens>('auth/login', { email, password }, locale);

export const register = (
  email: string,
  password: string,
  first_name: string,
  locale?: string,
) => post<AuthTokens>('auth/register', { email, password, first_name }, locale);

export const loginWithGoogle = (id_token: string, locale?: string) =>
  post<AuthTokens>('auth/google', { id_token }, locale);

export const loginAsDemo = (role: 'driver' | 'passenger', locale?: string) =>
  post<AuthTokens>('auth/demo', { role }, locale);

export const requestPasswordReset = (email: string, locale?: string) =>
  post<ApiMessage>('auth/password/reset', { email }, locale);

export const confirmPasswordReset = (
  uid: string,
  token: string,
  password: string,
  locale?: string,
) =>
  post<ApiMessage>(
    'auth/password/reset/confirm',
    { uid, token, password },
    locale,
  );

export const refreshTokens = (refresh: string) =>
  post<IRefreshToken>('auth/token/refresh', { refresh });

/** Kept for existing callers that pass FormData. */
export const sendRefreshToken = async (
  data: FormData,
): Promise<IRefreshToken> => refreshTokens(String(data.get('refresh') ?? ''));
