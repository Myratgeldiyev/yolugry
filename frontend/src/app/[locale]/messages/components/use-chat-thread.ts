'use client';
import {
  getChat,
  getMessages,
  markChatRead,
  sendMessage,
} from '@/services/chat/api';
import { ChatEvent, IChat, IChatMessage } from '@/services/chat/interfaces';
import { refreshSession } from '@/shared/api/fetchRequest';
import { chatSocketUrl } from '@/shared/config/env';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { useLocale } from 'next-intl';
import React from 'react';

const UNAUTHORIZED = 4401;
const FORBIDDEN = 4403;
const MAX_RETRY_MS = 30_000;
const TYPING_SHOWN_MS = 3_000;
const TYPING_SENT_EVERY_MS = 2_000;
const PRESENCE_REFRESH_MS = 60_000;

export interface PendingMessage {
  clientId: string;
  text: string;
  failed: boolean;
}

/** Merge by id, oldest first. */
const merge = (current: IChatMessage[], incoming: IChatMessage[]) => {
  const byId = new Map(current.map((m) => [m.id, m]));
  incoming.forEach((m) => byId.set(m.id, m));
  return [...byId.values()].sort((a, b) => a.id - b.id);
};

const newClientId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;

/**
 * State and socket for one chat. Messages go over ws/chat/{id}; while the
 * socket is down they fall back to REST, so sending never silently fails.
 */
export const useChatThread = (id: string) => {
  const locale = useLocale();
  const [chat, setChat] = React.useState<IChat | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [messages, setMessages] = React.useState<IChatMessage[]>([]);
  const [hasMore, setHasMore] = React.useState(false);
  const [pending, setPending] = React.useState<PendingMessage[]>([]);
  const [otherTyping, setOtherTyping] = React.useState(false);
  const [otherOnline, setOtherOnline] = React.useState(false);
  const [otherReadId, setOtherReadId] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const socketRef = React.useRef<WebSocket | null>(null);
  const otherIdRef = React.useRef<number | null>(null);
  const typingTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTypingSent = React.useRef(0);

  const applyChat = React.useCallback((c: IChat) => {
    otherIdRef.current = Number(c.other_user.id);
    setChat(c);
    setOtherOnline(c.other_user.is_online);
    setOtherReadId((current) => Math.max(current, c.other_read_id));
  }, []);

  // Chat, latest messages, and a periodic refresh of the other side's status.
  React.useEffect(() => {
    let cancelled = false;
    getChat(id)
      .then((c) => !cancelled && applyChat(c))
      .catch(() => !cancelled && setMissing(true));
    getMessages(id)
      .then((page) => {
        if (cancelled) return;
        setMessages((current) => merge(current, page.results));
        setHasMore(page.has_more);
      })
      .catch(() => {});
    const timer = setInterval(() => {
      getChat(id)
        .then((c) => !cancelled && applyChat(c))
        .catch(() => {});
    }, PRESENCE_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id, applyChat]);

  const markRead = React.useCallback(() => {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'read' }));
    } else {
      markChatRead(id).catch(() => {});
    }
  }, [id]);

  React.useEffect(() => {
    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;
    let stopped = false;

    const handle = (event: ChatEvent) => {
      switch (event.type) {
        case 'sent':
          setPending((current) =>
            current.filter((p) => p.clientId !== event.client_id),
          );
          setMessages((current) => merge(current, [event.message]));
          break;
        case 'message':
          setMessages((current) => merge(current, [event.message]));
          if (event.message.sender_id === otherIdRef.current) {
            setOtherTyping(false);
            if (document.visibilityState === 'visible') {
              socket?.send(JSON.stringify({ type: 'read' }));
            }
          }
          break;
        case 'typing':
          setOtherTyping(true);
          clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(
            () => setOtherTyping(false),
            TYPING_SHOWN_MS,
          );
          break;
        case 'read':
          if (event.user_id === otherIdRef.current) {
            setOtherReadId((current) => Math.max(current, event.read_id));
          }
          break;
        case 'presence':
          if (event.user_id === otherIdRef.current) {
            setOtherOnline(event.is_online);
          }
          break;
        case 'error':
          setError(event.message);
          if (event.client_id) {
            setPending((current) =>
              current.map((p) =>
                p.clientId === event.client_id ? { ...p, failed: true } : p,
              ),
            );
          }
          break;
      }
    };

    const connect = () => {
      const token = getAccessToken();
      if (stopped || !token) return;
      socket = new WebSocket(chatSocketUrl(id, token, locale));
      socketRef.current = socket;
      socket.addEventListener('open', () => {
        attempt = 0;
        socket?.send(JSON.stringify({ type: 'read' }));
        // Catch up on messages sent while disconnected.
        getMessages(id)
          .then((page) =>
            setMessages((current) => merge(current, page.results)),
          )
          .catch(() => {});
      });
      socket.addEventListener('message', (e: MessageEvent) => {
        try {
          handle(JSON.parse(e.data));
        } catch {
          // ignore malformed frames
        }
      });
      socket.addEventListener('close', async (e: CloseEvent) => {
        socketRef.current = null;
        if (stopped || e.code === FORBIDDEN) return;
        if (e.code === UNAUTHORIZED && !(await refreshSession())) return;
        retryTimer = setTimeout(
          connect,
          Math.min(MAX_RETRY_MS, 1000 * 2 ** attempt++),
        );
      });
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') markRead();
    };
    document.addEventListener('visibilitychange', onVisible);
    connect();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(typingTimer.current);
      document.removeEventListener('visibilitychange', onVisible);
      socket?.close();
    };
  }, [id, locale, markRead]);

  const send = React.useCallback(
    (text: string, retryOf?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const clientId = retryOf ?? newClientId();
      setError(null);
      setPending((current) =>
        retryOf
          ? current.map((p) =>
              p.clientId === retryOf ? { ...p, failed: false } : p,
            )
          : [...current, { clientId, text: trimmed, failed: false }],
      );
      const socket = socketRef.current;
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: 'message',
            text: trimmed,
            client_id: clientId,
          }),
        );
        return;
      }
      sendMessage(id, trimmed)
        .then((message) => {
          setPending((current) =>
            current.filter((p) => p.clientId !== clientId),
          );
          setMessages((current) => merge(current, [message]));
        })
        .catch((e: { message?: string }) => {
          setError(e?.message ?? null);
          setPending((current) =>
            current.map((p) =>
              p.clientId === clientId ? { ...p, failed: true } : p,
            ),
          );
        });
    },
    [id],
  );

  const notifyTyping = React.useCallback(() => {
    const now = Date.now();
    const socket = socketRef.current;
    if (
      socket?.readyState !== WebSocket.OPEN ||
      now - lastTypingSent.current < TYPING_SENT_EVERY_MS
    ) {
      return;
    }
    lastTypingSent.current = now;
    socket.send(JSON.stringify({ type: 'typing' }));
  }, []);

  const loadOlder = React.useCallback(async () => {
    const oldest = messages[0];
    if (!oldest) return;
    const page = await getMessages(id, oldest.id);
    setMessages((current) => merge(current, page.results));
    setHasMore(page.has_more);
  }, [id, messages]);

  return {
    chat,
    missing,
    messages,
    hasMore,
    pending,
    otherTyping,
    otherOnline,
    otherReadId,
    error,
    send,
    notifyTyping,
    loadOlder,
  };
};
