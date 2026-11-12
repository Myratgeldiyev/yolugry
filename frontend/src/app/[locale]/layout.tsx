import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/widgets/header';
import { GeneralLayout } from '@/widgets/general-layout';
import { NextIntlClientProvider } from 'next-intl';
import { hasLocale } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { NotificationsProvider } from '@/shared/lib/notifications';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Yolugry',
  description: '',
};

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
      <link rel="icon" href="/favicon.svg" sizes="any" />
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
