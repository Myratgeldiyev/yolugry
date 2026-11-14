'use client';
import { getChats } from '@/services/chat/api';
import { IChat } from '@/services/chat/interfaces';
import { useDateLabel } from '@/shared/hooks/date-label';
import { toLocalDateString } from '@/shared/lib/date';
import { useNotifications } from '@/shared/lib/notifications';
import { Card } from '@/shared/ui/card';
import { EmptyState } from '@/shared/ui/empty-state';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { timeOf } from './presence';

export const ChatList = () => {
  const t = useTranslations('Chat');
  const h = useTranslations('Header');
  const locale = useLocale();
  const dateLabel = useDateLabel();
  const { onChatActivity } = useNotifications();
  const [chats, setChats] = React.useState<IChat[] | null>(null);

  React.useEffect(() => {
    const load = () =>
      getChats()
        .then(setChats)
        .catch(() => setChats((current) => current ?? []));
    load();
    // New messages and reads anywhere reorder the list and update counts.
    return onChatActivity(load);
  }, [onChatActivity]);

  const today = toLocalDateString(new Date());
  const when = (iso: string) => {
    const day = toLocalDateString(new Date(iso));
    return day === today ? timeOf(iso) : dateLabel(day).split(',')[0];
  };

  return (
    <Card className="px-3! py-5! lg:px-7! lg:py-8! gap-4 min-h-[60vh]">
      <h1 className="text-[26px] lg:text-[36px] font-semibold px-2 lg:px-0">
        {h('Messages')}
      </h1>
      {chats === null ? (
        Array.from({ length: 4 }, (_, i) => (
          <BaseSkeleton key={i} className="w-full h-[64px]!" />
        ))
      ) : chats.length === 0 ? (
        <EmptyState title={t('NoChats')} image="/chats.svg">
          <p className="text-center text-(--gray-150) w-[80%]">
            {t('NoChatsHint')}
          </p>
        </EmptyState>
      ) : (
        <ul className="flex flex-col">
          {chats.map((chat) => (
            <li key={chat.id} className="border-b last:border-b-0">
              <Link
                href={`/${locale}/messages/${chat.id}`}
                className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-gray-50"
              >
                <div className="relative shrink-0">
                  <Image
                    src={chat.other_user.avatar || '/user-avatar.svg'}
                    alt=""
                    width={96}
                    height={96}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {chat.other_user.is_online && (
                    <span
                      aria-label={t('Online')}
                      className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#38C793] border-2 border-white"
                    />
                  )}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold truncate">
                      {chat.other_user.first_name}
                      <span className="font-normal text-(--gray-150)">
                        {' · '}
                        {t(chat.role === 'driver' ? 'Passenger' : 'Driver')}
                      </span>
                    </span>
                    <span className="text-[12px] text-(--gray-150) shrink-0">
                      {when(chat.last_message?.created_at ?? chat.updated_at)}
                    </span>
                  </div>
                  <span className="text-[13px] text-(--gray-150) truncate">
                    {chat.trip.from_city} → {chat.trip.to_city},{' '}
                    {dateLabel(chat.trip.date).split(',')[0]}
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={clsx(
                        'text-[14px] truncate',
                        chat.unread_count > 0
                          ? 'font-semibold text-ink'
                          : 'text-(--gray-150)',
                      )}
                    >
                      {chat.last_message?.text ?? t('NoMessagesYet')}
                    </span>
                    {chat.unread_count > 0 && (
                      <span className="min-w-5 h-5 px-1.5 rounded-full bg-(--orange-50) text-white text-[11px] flex items-center justify-center shrink-0">
                        {chat.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
