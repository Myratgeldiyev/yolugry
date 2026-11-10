'use client';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { useSyncExternalStore } from 'react';

// Values that only exist in the browser (cookies, localStorage). Reading them
// through useSyncExternalStore renders the server snapshot first, then the
// real value, without the setState-in-effect dance and without hydration
// mismatches. Login/logout do a full page reload, so no subscription is needed.
const noSubscribe = () => () => {};

/** false during SSR and the hydration render, true afterwards. */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/** Whether an access token cookie is present. */
export const useIsLoggedIn = (): boolean =>
  useSyncExternalStore(
    noSubscribe,
    () => !!getAccessToken(),
    () => false,
  );

/** A localStorage string ('' when missing or unavailable). */
export const useStoredValue = (key: string): string =>
  useSyncExternalStore(
    noSubscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? '';
      } catch {
        return '';
      }
    },
    () => '',
  );

/**
 * A localStorage value written together with a timestamp key; '' once it is
 * older than maxAgeMs.
 */
export const useCachedValue = (
  key: string,
  timestampKey: string,
  maxAgeMs: number,
): string =>
  useSyncExternalStore(
    noSubscribe,
    () => {
      try {
        const value = localStorage.getItem(key);
        const savedAt = Number(localStorage.getItem(timestampKey));
        return value && Date.now() - savedAt < maxAgeMs ? value : '';
      } catch {
        return '';
      }
    },
    () => '',
  );
