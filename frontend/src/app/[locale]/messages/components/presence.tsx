'use client';
import { IChatUser } from '@/services/chat/interfaces';
import { useDateLabel } from '@/shared/hooks/date-label';
import { toLocalDateString } from '@/shared/lib/date';
import { useTranslations } from 'next-intl';

/** "HH:MM" in local time. */
export const timeOf = (iso: string): string => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** "Online", "Last seen Noýabr 11, Çarşenbe 18:05" or nothing. */
export const PresenceLabel = ({
  user,
  online,
}: {
  user: IChatUser;
  online: boolean;
}) => {
  const t = useTranslations('Chat');
  const dateLabel = useDateLabel();
  if (online) {
    return <span className="text-[#38C793]">{t('Online')}</span>;
  }
  if (!user.last_seen) return null;
  const when = `${dateLabel(toLocalDateString(new Date(user.last_seen)))} ${timeOf(user.last_seen)}`;
  return <span>{t('LastSeen', { when })}</span>;
};
