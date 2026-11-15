import { routing } from '@/i18n/routing';
import type { Metadata } from 'next';

/**
 * Canonical and hreflang links for a public page. They must name the page
 * itself, so they live on each page, not in the layout (a layout-wide
 * canonical would point every page at the home page).
 *
 * Usage: `export const generateMetadata = pageMetadata('/premium');`
 */
export const pageMetadata =
  (path: string) =>
  async ({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> => {
    const { locale } = await params;
    return {
      alternates: {
        canonical: `/${locale}${path}`,
        languages: {
          ...Object.fromEntries(
            routing.locales.map((l) => [l, `/${l}${path}`]),
          ),
          'x-default': `/${routing.defaultLocale}${path}`,
        },
      },
    };
  };
