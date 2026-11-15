import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/shared/config/env';
import { MetadataRoute } from 'next';

// Account pages are behind a login and have nothing to index.
const PRIVATE = [
  'user',
  'messages',
  'add-trip',
  'add-driver-trip',
  'giftcard',
  'comment',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: routing.locales.flatMap((l) =>
        PRIVATE.map((p) => `/${l}/${p}`),
      ),
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
