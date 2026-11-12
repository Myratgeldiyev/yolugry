'use client';
import {
  getNotifications,
  markAllNotificationsRead,
} from '@/services/notifications/api';
import {
  INotificationEvent,
  INotifications,
} from '@/services/notifications/interfaces';
import { refreshSession } from '@/shared/api/fetchRequest';
import { notificationsSocketUrl } from '@/shared/config/env';
import { useIsLoggedIn } from '@/shared/hooks/client-state';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { enablePush } from '@/shared/lib/push';
import { useLocale } from 'next-intl';
import Link from 'next/link';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import toast from 'react-hot-toast';

// The server closes the socket with this code for a missing or expired token.
const UNAUTHORIZED = 4401;
const MAX_RETRY_MS = 30_000;

interface NotificationsContextType {
  notifications: INotifications[];
  /** false until the first list has loaded. */
  loaded: boolean;
  unreadCount: number;
  /** Marked read during this visit; the list keeps highlighting them. */
  recentlyRead: ReadonlySet<string>;
  /** Reload the list, e.g. after accepting a request. */
  refresh: () => Promise<void>;
  markAllRead: () => void;
}

const NotificationsContext = createContext<
  NotificationsContextType | undefined
>(undefined);

/**
 * The one notification socket for the whole app. The list comes over REST;
 * the socket only pushes new notifications. Guests never connect.
 */
export const NotificationsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const isLoggedIn = useIsLoggedIn();
  const locale = useLocale();
  const [notifications, setNotifications] = useState<INotifications[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [recentlyRead, setRecentlyRead] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const refresh = useCallback(async () => {
    try {
      setNotifications(await getNotifications());
    } catch {
      // Keep what we have; the next push or refresh tries again.
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let stopped = false;

    const connect = () => {
      const token = getAccessToken();
      if (stopped || !token) return;
      socket = new WebSocket(notificationsSocketUrl(token, locale));
      socket.addEventListener('open', () => {
        attempt = 0;
        // Catch up on anything missed while disconnected.
        refresh();
      });
      socket.addEventListener('message', (event: MessageEvent) => {
        let data: INotificationEvent;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        if (data.action !== 'new_notification') return;
        setNotifications((current) => [
          data,
          ...current.filter((n) => n.id !== data.id),
        ]);
        toast.custom(<NotificationToast message={data.message} />);
      });
      socket.addEventListener('close', async (event: CloseEvent) => {
        if (stopped) return;
        if (event.code === UNAUTHORIZED && !(await refreshSession())) return;
        const delay = Math.min(MAX_RETRY_MS, 1000 * 2 ** attempt++);
        retryTimer = setTimeout(connect, delay);
      });
    };

    connect();
    // Keeps an existing push registration current; never prompts.
    enablePush(locale).catch(() => {});
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      socket?.close();
    };
  }, [isLoggedIn, locale, refresh]);

  const markAllRead = useCallback(() => {
    const unread = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unread.length === 0) return;
    setRecentlyRead((current) => new Set([...current, ...unread]));
    setNotifications((current) => current.map((n) => ({ ...n, read: true })));
    markAllNotificationsRead().catch(() => {});
  }, [notifications]);

  const value = useMemo(
    () => ({
      notifications,
      loaded,
      unreadCount: notifications.filter((n) => !n.read).length,
      recentlyRead,
      refresh,
      markAllRead,
    }),
    [notifications, loaded, recentlyRead, refresh, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationsProvider',
    );
  }
  return context;
};

const NotificationToast = ({ message }: { message: string }) => {
  const locale = useLocale();
  return (
    <Link
      href={`/${locale}/user/notifications`}
      className="max-w-md w-full bg-white shadow-lg border rounded-lg pointer-events-auto flex p-4 animate-enter"
    >
      <p className="text-sm text-ink">{message}</p>
    </Link>
  );
};
