import { useSyncExternalStore } from 'react';

const detect = (): string => {
  const userAgent = navigator.userAgent || navigator.vendor;
  const platform = navigator.platform.toLowerCase();
  if (platform.includes('mac') || platform.includes('win')) return 'web';
  if (/iPad|iPhone|iPod/.test(userAgent)) return 'ios';
  if (/android/i.test(userAgent)) return 'android';
  return 'other';
};

/** 'unknown' on the server and during hydration, then the real device type. */
export const useDeviceType = (): string =>
  useSyncExternalStore(
    () => () => {},
    detect,
    () => 'unknown',
  );
