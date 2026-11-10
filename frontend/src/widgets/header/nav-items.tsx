'use client';
import { Icon } from '@/app/[locale]/components/icon';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { IWebSocket } from '@/shared/lib/websocket-context';
import { LangDropDown } from '@/shared/ui/lang-dropdown';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { notificationsSocketUrl } from '@/shared/config/env';

export const NavItems = () => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [isloading, setIsloading] = React.useState<boolean>(true);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();
  const t = useTranslations('Header');
  const ui = useTranslations('UI');
  const locale = useLocale();
  const [notifications, setNotifications] = React.useState<IWebSocket>();
  const [count, setCount] = React.useState<number>(0);
  const router = useRouter();
  const handleNotificationClick = () => {
    try {
      if (notifications && notifications.notifications.length > 0) {
        const unreadNotifications = notifications.notifications.filter(
          (notification) => !notification.read,
        );

        unreadNotifications.forEach((notification) => {
          const socket = new WebSocket(notificationsSocketUrl(accessToken));

          socket.addEventListener('open', () => {
            console.log('Marking notification as read');
            socket.send(
              JSON.stringify({
                action: 'read_notification',
                notification_id: notification.id,
              }),
            );
          });

          socket.addEventListener('close', () => {
            console.log('WebSocket connection closed after marking as read');
          });
        });

        setCount(0);
      }
    } catch (error) {
      console.log(error);
    }
  };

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
  }, [accessToken]);

  // check if is register

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
      setIsloading(false);
    } else {
      setIsRegistered(false);
      setIsloading(false);
    }
  }, [accessToken, setIsRegistered, locale, router]);

  React.useEffect(() => {
    if (!accessToken) {
      localStorage.setItem('isRegistred', 'false');
    } else {
      localStorage.setItem('isRegistred', 'true');
    }
  }, [accessToken]);
  const localpath = (path: string) => `/${locale}${path}`;
  return (
    <div className="flex md:flex-row flex-col gap-y-6 xlg:gap-x-8 items-start xlg:items-center ml-5 w-full justify-between">
      <div className="flex items-center gap-x-8 lg:ml-10">
        {isloading ? (
          <>
            <BaseSkeleton className="w-[80px] h-[25px]" />
            <BaseSkeleton className="w-[80px] h-[25px]" />
          </>
        ) : (
          <>
            <Link
              href={localpath(isRegistered ? '/add-trip' : '/register')}
              className="flex flex-row transtion-all duration-200 easi-in-out  gap-x-1 py-2 px-3 rounded-xl  items-center hover:bg-black/25 hover:bg-opacity-50"
            >
              <Icon type="add circle" color="white" className="!h-[22px]" />

              <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
                {t('Create')}
              </div>
            </Link>
            <Link
              href={localpath(isRegistered ? '/user/trips' : '/register')}
              className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-1 py-2 px-3 rounded-xl items-center"
            >
              <Icon type="wayto" color="white" className="!h-[22px]" />

              <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
                {t('Trips')}
              </div>
            </Link>
          </>
        )}
      </div>
      <div className="flex items-center gap-x-5">
        {isloading ? (
          <>
            <BaseSkeleton className="w-[40px] h-[25px]" />
            <BaseSkeleton className="w-[40px] h-[25px]" />
          </>
        ) : (
          <>
            <Link
              href={localpath('/user/notifications')}
              aria-label={ui('notifications')}
              onClick={handleNotificationClick}
              className="flex transtion-all duration-200 relative easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
            >
              <Icon type="bell" color="white" className="!h-[22px]" />
              {count > 0 && (
                <span className="absolute w-5 h-5 flex text-white items-center justify-center text-[10px] bg-red-500 rounded-full top-0 right-1">
                  {count}
                </span>
              )}
            </Link>
            <LangDropDown isOpen={isOpen} setIsOpen={setIsOpen} />
          </>
        )}
        {isloading ? (
          <BaseSkeleton className="w-[90px] h-[25px]" />
        ) : (
          <>
            {isRegistered ? (
              <Link
                href={localpath(isRegistered ? '/user/profile' : '/register')}
                className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
              >
                <Icon type="user" color="white" className="!h-[22px]" />

                <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
                  {t('Profile')}
                </div>
              </Link>
            ) : (
              <Link
                href={localpath('/register')}
                className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
              >
                <Icon type="user" color="white" className="!h-[22px]" />

                <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
                  {t('Login')}
                </div>
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
};
