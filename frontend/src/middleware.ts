import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['en', 'tk', 'ru'],
  defaultLocale: 'en',
});

export const config = {
  matcher: ['/', '/(tk|en|ru)/:path*'],
};
