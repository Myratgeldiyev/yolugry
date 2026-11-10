'use client';
import { parseLocalDate } from '@/shared/lib/date';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/**
 * "YYYY-MM-DD" → "Noýabr 11, Çarşenbe" in the page's language. Names come from
 * the message files: browsers ship no Turkmen date data, so Intl falls back to
 * the browser's own language for /tk.
 */
export const useDateLabel = () => {
  const m = useTranslations('Months');
  const w = useTranslations('WeekDays');
  return useCallback(
    (value: string): string => {
      const date = parseLocalDate(value);
      return `${m(MONTHS[date.getMonth()])} ${date.getDate()}, ${w(WEEKDAYS[date.getDay()])}`;
    },
    [m, w],
  );
};
