import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/widgets/header';
import { GeneralLayout } from '@/widgets/general-layout';
import { NextIntlClientProvider } from 'next-intl';
import { hasLocale } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { SITE_URL } from '@/shared/config/env';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { NotificationsProvider } from '@/shared/lib/notifications';
import { Toaster } from 'react-hot-toast';

const OG_LOCALES: Record<string, string> = {
  en: 'en_US',
  tk: 'tk_TM',
  ru: 'ru_RU',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'Meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: '%s · Yolugry' },
    description: t('description'),
    applicationName: 'Yolugry',
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
        'x-default': `/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Yolugry',
      title: t('title'),
      description: t('description'),
      url: `/${locale}`,
      locale: OG_LOCALES[locale],
    },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/favicon.svg' },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const messages = await getMessages();
  return (
    <html lang={locale}>
      <body className="scrollbar-hide">
        <NextIntlClientProvider messages={messages}>
          <NotificationsProvider>
            <GeneralLayout />
            <Toaster position="bottom-right" />
            {children}
          </NotificationsProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
