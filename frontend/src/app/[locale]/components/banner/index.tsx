'use client';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { IWebSocket } from '@/shared/lib/websocket-context';
import { Container } from '@/shared/ui/container';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';
import { Icon } from '../icon';
import { MainSearch } from '../main-search';
import { notificationsSocketUrl } from '@/shared/config/env';

export const Banner = () => {
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');
  const [notifications, setNotifications] = React.useState<IWebSocket>();
  const [count, setCount] = React.useState<number>(0);
  const [isFinished, setIsFinished] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (notifications && notifications.notifications.length > 0) {
      const unreadNotifications = notifications.notifications.filter(
        (notification) => !notification.read,
      );

      setCount(unreadNotifications.length);
      console.log(unreadNotifications.length);
    }
  }, [notifications?.notifications.length, notifications]);

  // websocket
  React.useEffect(() => {
    const token = getAccessToken();

    const socket = new WebSocket(notificationsSocketUrl(token));

    socket.addEventListener('open', () => {
      console.log('WebSocket connected');
      socket.send(JSON.stringify({ action: 'list_notifications' }));
    });

    socket.addEventListener('message', (event: MessageEvent) => {
      try {
        const parsedData: IWebSocket = JSON.parse(event.data);
        if (parsedData.notifications) {
          setNotifications(parsedData);
        }
      } catch (error) {
        console.error('Message parsing error:', error);
      }
    });

    socket.addEventListener('error', (error: Event) => {
      console.error('WebSocket error:', error);
    });

    socket.addEventListener('close', () => {
      console.log('WebSocket connection closed');
    });

    return () => {
      socket.close();
      console.log('WebSocket connection cleared');
    };
  }, []);
  const locale = useLocale();
  return (
    <section className="w-full  flex flex-col bg-[#F6A643]  h-[250px]  md:h-[45%]  lg:px-0">
      <Container>
        <div className="w-full  flex flex-col  lg:px-0 gap-y-1 md:gap-y-5 md:items-center font-semibold  justify-center text-white mt-3 lg:mt-[50px]">
          <h1 className="xl:text-[40px] 2xl:text-[46px] md:text-[36px] text-center hidden md:flex ">
            {t('TripsWithCompanions')}
          </h1>
          <p className="text-[22px] hidden md:flex">{t('WhereAreYouGoing')}</p>
          <Link
            className="flex self-end md:hidden relative"
            aria-label={ui('notifications')}
            href={`/${locale}/user/notifications`}
          >
            {}
            {count > 0 && (
              <span className="bg-red-500 flex items-center absolute right-3 bottom-3  text-center justify-center px-2 w-4 h-4  text-[10px] rounded-full">
                {count}
              </span>
            )}
            <Icon type="bell" color="white" className="w-6 h-6" />
          </Link>
          <p className="text-[26px] md:hidden text-center ">
            {t('ShareTripWithCompanions')}
          </p>
        </div>
        <MainSearch
          className=""
          setIsFinished={setIsFinished}
          isFinished={isFinished}
        />
      </Container>
    </section>
  );
};
