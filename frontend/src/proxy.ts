import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intl = createMiddleware(routing);

// Pages that only make sense with an account. Everything else is public.
const PRIVATE = [
  'user',
  'messages',
  'add-trip',
  'add-driver-trip',
  'giftcard',
  'comment',
];

export default function proxy(request: NextRequest) {
  const [, locale, section] = request.nextUrl.pathname.split('/');
  if (
    PRIVATE.includes(section) &&
    (routing.locales as readonly string[]).includes(locale) &&
    !request.cookies.get('accessToken')?.value
  ) {
    // The API still checks the token; this only saves a guest from an empty page.
    return NextResponse.redirect(new URL(`/${locale}/register`, request.url));
  }
  return intl(request);
}

export const config = {
  matcher: ['/', '/(tk|en|ru)/:path*'],
};
