import { routing } from '@/i18n/routing';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

export const alt = 'Yolugry';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The share card: brand orange, name and the tagline in the page language.
export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: 'Meta',
  });
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        background: '#F6A643',
        color: '#161616',
      }}
    >
      <div style={{ fontSize: 120, fontWeight: 700 }}>Yolugry</div>
      <div style={{ fontSize: 48, marginTop: 24, maxWidth: 900 }}>
        {t('ogTagline')}
      </div>
    </div>,
    size,
  );
}
