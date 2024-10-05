import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/widgets/header';
import { GeneralLayout } from '@/widgets/general-layout';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Notification } from './components/notification';
import { WebSocketProvider } from '@/shared/lib/websocket-context';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Yolugry',
  description: '',
};

export default async function RootLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: {
    locale: string;
  };
}) {
  const messages = await getMessages();
  return (
    <html lang={locale}>
      <link rel="icon" href="/favicon.svg" sizes="any" />
      <body className="scrollbar-hide">
        <NextIntlClientProvider messages={messages}>
          <WebSocketProvider>
            <GeneralLayout />
            <Notification />
            <Toaster position="bottom-right" />
          </WebSocketProvider>

          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
