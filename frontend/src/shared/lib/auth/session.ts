import { AuthTokens, IRefreshToken } from '@/services/auth/interfaces';
import {
  removeAccessToken,
  removeRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/shared/lib/cookies/token';
import { removeInformation } from '@/shared/lib/localStorage/information';

// Older code reads tokens from cookies, some from localStorage; keep both in
// sync from one place until the auth state is unified.
export const saveSession = (tokens: IRefreshToken | AuthTokens) => {
  setAccessToken(tokens.access);
  setRefreshToken(tokens.refresh);
  try {
    localStorage.setItem('accessToken', tokens.access);
    localStorage.setItem('refreshToken', tokens.refresh);
  } catch {
    // storage unavailable (private mode); cookies still work
  }
};

export const getStoredRefreshToken = (): string => {
  try {
    return (localStorage.getItem('refreshToken') || '').replace(/"/g, '');
  } catch {
    return '';
  }
};

export const clearSession = () => {
  removeAccessToken();
  removeRefreshToken();
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    removeInformation();
  } catch {
    // ignore
  }
};
