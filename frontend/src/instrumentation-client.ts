import { SENTRY_DSN } from '@/shared/config/env';

// Runs before the app hydrates. Sentry is loaded only when a DSN is set, so
// it stays out of the bundle otherwise; the browser SDK sends no user data by
// default.
if (SENTRY_DSN) {
  import('@sentry/browser').then((Sentry) =>
    Sentry.init({
      dsn: SENTRY_DSN,
      environment: process.env.NODE_ENV,
    }),
  );
}
