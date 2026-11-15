'use client';
import { Icon } from '@/app/[locale]/components/icon';
import { IChatMessage } from '@/services/chat/interfaces';
import { useDateLabel } from '@/shared/hooks/date-label';
import { toLocalDateString } from '@/shared/lib/date';
import { Card } from '@/shared/ui/card';
import { EmptyState } from '@/shared/ui/empty-state';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { PresenceLabel, timeOf } from './presence';
import { useChatThread } from './use-chat-thread';

// Stay pinned to the newest message unless the reader scrolled further up.
const NEAR_BOTTOM_PX = 120;

export const ChatThread = ({ id }: { id: string }) => {
  const t = useTranslations('Chat');
  const ui = useTranslations('UI');
  const locale = useLocale();
  const dateLabel = useDateLabel();
  const thread = useChatThread(id);
  const { chat, messages, pending } = thread;
  const [draft, setDraft] = React.useState('');
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);
  const pinned = React.useRef(true);

  const otherId = chat ? Number(chat.other_user.id) : null;
  const closed = chat?.trip.status === 'cancelled';

  // Scroll to the newest message when one arrives and the reader is at the end.
  const lastId = messages.at(-1)?.id;
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (list && pinned.current) list.scrollTop = list.scrollHeight;
  }, [lastId, pending.length, thread.otherTyping]);

  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    pinned.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX;
  };

  const loadOlder = async () => {
    const list = listRef.current;
    const before = list?.scrollHeight ?? 0;
    setLoadingOlder(true);
    try {
      await thread.loadOlder();
    } finally {
      setLoadingOlder(false);
    }
    // Keep the message the reader was looking at in place.
    requestAnimationFrame(() => {
      if (list) list.scrollTop += list.scrollHeight - before;
    });
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    pinned.current = true;
    thread.send(draft);
    setDraft('');
  };

  if (thread.missing) {
    return (
      <Card>
        <EmptyState title={t('NotFound')} image="/chats.svg">
          <Link href={`/${locale}/messages`} className="underline">
            {t('AllChats')}
          </Link>
        </EmptyState>
      </Card>
    );
  }

  const status = (m: IChatMessage) =>
    m.id <= thread.otherReadId ? t('Read') : t('Sent');

  return (
    <Card className="p-0! h-[calc(100dvh-170px)] lg:h-[calc(100dvh-200px)] min-h-[420px] overflow-hidden">
      <header className="flex items-center gap-3 border-b px-3 lg:px-6 py-3">
        <Link
          href={`/${locale}/messages`}
          aria-label={t('AllChats')}
          className="p-2 -ml-2 rounded-xl hover:bg-gray-50"
        >
          <Icon
            type="narrow-right"
            color="#000"
            className="rotate-180 w-6 h-6"
          />
        </Link>
        {chat ? (
          <>
            <Image
              src={chat.other_user.avatar || '/user-avatar.svg'}
              alt=""
              width={80}
              height={80}
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold truncate">
                {chat.other_user.first_name}
              </span>
              <span className="text-[12px] text-(--gray-150) truncate">
                {thread.otherTyping ? (
                  <span className="text-[#38C793]">{t('Typing')}</span>
                ) : (
                  <PresenceLabel
                    user={chat.other_user}
                    online={thread.otherOnline}
                  />
                )}
              </span>
            </div>
            <Link
              href={`/${locale}/trip/${chat.trip.id}`}
              className="ml-auto text-right text-[12px] lg:text-[14px] text-(--gray-150) hover:underline shrink-0"
            >
              {chat.trip.from_city} → {chat.trip.to_city}
              <br />
              {dateLabel(chat.trip.date).split(',')[0]}, {chat.trip.start_time}
            </Link>
          </>
        ) : (
          <BaseSkeleton className="w-[160px] h-10!" />
        )}
      </header>

      <div
        ref={listRef}
        onScroll={onScroll}
        role="log"
        aria-live="polite"
        className="flex-1 overflow-y-auto px-3 lg:px-6 py-4 flex flex-col gap-1"
      >
        {thread.hasMore && (
          <button
            type="button"
            onClick={loadOlder}
            disabled={loadingOlder}
            className="self-center text-[13px] text-(--gray-150) underline mb-2 disabled:opacity-50"
          >
            {t('LoadOlder')}
          </button>
        )}
        {chat && messages.length === 0 && pending.length === 0 && (
          <p className="m-auto text-center text-(--gray-150) max-w-[80%]">
            {t('StartHint', { name: chat.other_user.first_name })}
          </p>
        )}
        {messages.map((m, i) => {
          const mine = m.sender_id !== otherId;
          const day = toLocalDateString(new Date(m.created_at));
          const newDay =
            i === 0 ||
            day !== toLocalDateString(new Date(messages[i - 1].created_at));
          return (
            <React.Fragment key={m.id}>
              {newDay && (
                <div className="self-center text-[12px] text-(--gray-150) my-2">
                  {dateLabel(day)}
                </div>
              )}
              <Bubble mine={mine}>
                <span className="whitespace-pre-wrap wrap-break-word">
                  {m.text}
                </span>
                <span
                  className={clsx(
                    'text-[11px] self-end',
                    mine ? 'text-white/80' : 'text-(--gray-150)',
                  )}
                >
                  {timeOf(m.created_at)}
                  {mine && (
                    <span title={status(m)} aria-label={status(m)}>
                      {' '}
                      {m.id <= thread.otherReadId ? '✓✓' : '✓'}
                    </span>
                  )}
                </span>
              </Bubble>
            </React.Fragment>
          );
        })}
        {pending.map((p) => (
          <Bubble key={p.clientId} mine faded={!p.failed}>
            <span className="whitespace-pre-wrap wrap-break-word">
              {p.text}
            </span>
            {p.failed ? (
              <button
                type="button"
                onClick={() => thread.send(p.text, p.clientId)}
                className="text-[11px] self-end underline"
              >
                {t('NotSentRetry')}
              </button>
            ) : (
              <span className="text-[11px] self-end text-white/80">
                {t('Sending')}
              </span>
            )}
          </Bubble>
        ))}
      </div>

      {closed ? (
        <p className="border-t px-6 py-4 text-center text-(--gray-150)">
          {t('Closed')}
        </p>
      ) : (
        <form
          onSubmit={submit}
          className="border-t px-3 lg:px-6 py-3 flex items-end gap-2"
        >
          <textarea
            value={draft}
            rows={1}
            maxLength={2000}
            aria-label={t('WriteMessage')}
            placeholder={t('WriteMessage')}
            onChange={(e) => {
              setDraft(e.target.value);
              thread.notifyTyping();
            }}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter adds a line.
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                submit();
              }
            }}
            className="flex-1 resize-none max-h-[120px] border rounded-xl px-4 py-3 outline-hidden focus:border-(--orange-50)"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={ui('send')}
            className="h-[48px] w-[48px] shrink-0 rounded-xl bg-(--orange-50) flex items-center justify-center disabled:opacity-50"
          >
            <Icon type="send" color="#fff" className="w-5 h-5" />
          </button>
        </form>
      )}
      {thread.error && (
        <p role="alert" className="px-6 pb-3 text-[13px] text-red-500">
          {thread.error}
        </p>
      )}
    </Card>
  );
};

const Bubble = ({
  mine,
  faded = false,
  children,
}: {
  mine: boolean;
  faded?: boolean;
  children: React.ReactNode;
}) => (
  <div
    className={clsx(
      'max-w-[80%] lg:max-w-[70%] rounded-2xl px-4 py-2 flex flex-col gap-0.5',
      mine
        ? 'self-end bg-(--orange-50) text-white rounded-br-md'
        : 'self-start bg-gray-100 text-ink rounded-bl-md',
      faded && 'opacity-60',
    )}
  >
    {children}
  </div>
);
