/**
 * Calendar dates as the user sees them. `toISOString()` converts to UTC, which
 * shifts a date picked at local midnight to the previous day in UTC+ zones
 * (Turkmenistan is UTC+5), so never use it for dates.
 */
const pad = (n: number) => String(n).padStart(2, '0');

/** Date → "YYYY-MM-DD" in local time. */
export const toLocalDateString = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** "YYYY-MM-DD" → Date at local midnight (new Date(str) would use UTC). */
export const parseLocalDate = (value: string): Date => {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
