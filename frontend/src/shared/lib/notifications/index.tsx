'use client';
import { getChatUnreadCount } from '@/services/chat/api';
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
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';

// The server closes the socket with this code for a missing or expired token.
const UNAUTHORIZED = 4401;
const MAX_RETRY_MS = 30_000;
// Keeps "online" status fresh; the server treats 90 s of silence as offline.
const PING_MS = 45_000;

/** Chat activity relayed by the notification socket (any page). */
export type ChatActivity =
  | { action: 'chat_message'; conversation_id: number }
  | { action: 'chat_read'; conversation_id: number };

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
  /** Unread chat messages, for the messages badge. */
  chatUnread: number;
  /** Listen to chat activity; returns the unsubscribe function. */
  onChatActivity: (listener: (event: ChatActivity) => void) => () => void;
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
  const [chatUnread, setChatUnread] = useState(0);
  const chatListeners = useRef(new Set<(event: ChatActivity) => void>());

  const refreshChatUnread = useCallback(async () => {
    try {
      setChatUnread((await getChatUnreadCount()).count);
    } catch {
      // keep the last count
    }
  }, []);

  const onChatActivity = useCallback(
    (listener: (event: ChatActivity) => void) => {
      chatListeners.current.add(listener);
      return () => {
        chatListeners.current.delete(listener);
      };
    },
    [],
  );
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
    const ping = setInterval(() => {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ action: 'ping' }));
      }
    }, PING_MS);

    const connect = () => {
      const token = getAccessToken();
      if (stopped || !token) return;
      socket = new WebSocket(notificationsSocketUrl(token, locale));
      socket.addEventListener('open', () => {
        attempt = 0;
        // Catch up on anything missed while disconnected.
        refresh();
        refreshChatUnread();
      });
      socket.addEventListener('message', (event: MessageEvent) => {
        let data: INotificationEvent | ChatActivity;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        if (data.action === 'chat_message' || data.action === 'chat_read') {
          const activity = data;
          refreshChatUnread();
          chatListeners.current.forEach((listener) => listener(activity));
          return;
        }
        if (data.action !== 'new_notification') return;
        const notification = data;
        setNotifications((current) => [
          notification,
          ...current.filter((n) => n.id !== notification.id),
        ]);
        toast.custom(<NotificationToast message={notification.message} />);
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
      clearInterval(ping);
      clearTimeout(retryTimer);
      socket?.close();
    };
  }, [isLoggedIn, locale, refresh, refreshChatUnread]);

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
      chatUnread,
      onChatActivity,
    }),
    [
      notifications,
      loaded,
      recentlyRead,
      refresh,
      markAllRead,
      chatUnread,
      onChatActivity,
    ],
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
