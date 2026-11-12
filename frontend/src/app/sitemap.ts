import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/shared/config/env';
import { MetadataRoute } from 'next';

// Public pages, each in every language with hreflang alternates.
const PAGES = [
  { path: '', priority: 1 },
  { path: '/about-drivers', priority: 0.7 },
  { path: '/passengers', priority: 0.7 },
  { path: '/premium', priority: 0.6 },
  { path: '/terms-of-use', priority: 0.3 },
  { path: '/feedback', priority: 0.3 },
  { path: '/register', priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority }) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      changeFrequency: 'weekly' as const,
      priority,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
        ),
      },
    })),
  );
}
