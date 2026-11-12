'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { INotifications } from '@/services/notifications/interfaces';
import { useHydrated } from '@/shared/hooks/client-state';
import { useDateLabel } from '@/shared/hooks/date-label';
import { useNotifications } from '@/shared/lib/notifications';
import { enablePush, pushSupported } from '@/shared/lib/push';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import { EmptyState } from '@/shared/ui/empty-state';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';
import toast from 'react-hot-toast';

export const Notifications = () => {
  const ui = useTranslations('UI');
  const locale = useLocale();
  const { notifications, loaded, unreadCount, markAllRead } =
    useNotifications();
  const hydrated = useHydrated();
  const [asked, setAsked] = React.useState(false);
  const canAskForPush =
    hydrated &&
    !asked &&
    pushSupported() &&
    Notification.permission === 'default';

  const turnOnPush = async () => {
    setAsked(true);
    const on = await enablePush(locale, true).catch(() => false);
    if (on) toast.success(ui('pushEnabled'));
  };

  // Seeing the list clears the bell badge, also for pushes that arrive while
  // the page is open. Items read now stay highlighted (recentlyRead).
  React.useEffect(() => {
    if (loaded && unreadCount > 0) markAllRead();
  }, [loaded, unreadCount, markAllRead]);

  return (
    <div className="flex flex-col lg:bg-white p-2 lg:p-8 rounded-3xl overflow-y-auto lg:shadow-lg h-[calc(100vh-30vh)] w-full gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] lg:text-[36px] font-semibold">
          {ui('notifications')}
        </h1>
        {canAskForPush && (
          <Button
            title={ui('enablePush')}
            className="!h-[36px] !rounded-xl !text-[14px] bg-[--black-100]"
            onClick={turnOnPush}
          />
        )}
      </div>
      {!loaded ? (
        <div className="flex flex-col w-full gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <BaseSkeleton key={i} className="w-full !h-[55px] mt-2" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState title={ui('noNotifications')} image="/not_rate.svg" />
      ) : (
        <ul className="flex flex-col w-full gap-3">
          {notifications.map((item) => (
            <NotificationItem key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
};

const NotificationItem = ({ item }: { item: INotifications }) => {
  const t = useTranslations('Notifications');
  const ui = useTranslations('UI');
  const locale = useLocale();
  const dateLabel = useDateLabel();
  const { refresh, recentlyRead } = useNotifications();
  const isNew = !item.read || recentlyRead.has(item.id);
  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const [busy, setBusy] = React.useState(false);
  const request = item.book_request;

  const answer = async (accept: boolean) => {
    if (!request || !item.trip_id) return;
    setBusy(true);
    try {
      const id = request.id.toString();
      await (accept ? acceptReq : declineReq)(id, item.trip_id);
      toast.success(ui(accept ? 'requestAccepted' : 'requestDeclined'));
      await refresh();
    } catch {
      toast.error(ui('somethingWrong'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex w-full justify-between gap-3 border-b pb-5">
      <div className="flex flex-col gap-2 min-w-0">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className={`mt-1.5 w-3 h-3 shrink-0 rounded-full ${isNew ? 'bg-[#38C793]' : 'bg-gray-300'}`}
          />
          <p className={`text-[--black-100] ${isNew ? 'font-semibold' : ''}`}>
            {item.message}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 ml-6">
          {request?.active && (
            <>
              <Button
                className="!border-[#E2E4E9] font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl !text-[--black-100] border"
                title={t('Reject')}
                disabled={busy}
                onClick={() => answer(false)}
              />
              <Button
                className="font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl bg-[--orange-50]"
                title={t('Accept')}
                disabled={busy}
                onClick={() => answer(true)}
              />
            </>
          )}
          {item.message_type === 'trip_finished' && item.trip_id && (
            <Link
              href={`/${locale}/comment/send/driver?tripId=${item.trip_id}`}
              className="text-[14px] font-semibold underline"
            >
              {ui('leaveReview')}
            </Link>
          )}
          {item.trip_id && item.message_type !== 'trip_finished' && (
            <Link
              href={`/${locale}/trip/${item.trip_id}`}
              className="text-[14px] text-[--gray-150] underline"
            >
              {t('OpenTrip')}
            </Link>
          )}
        </div>
      </div>
      <div className="flex self-end items-center gap-1 shrink-0">
        <Icon type="req-calendar" color="#868C98" />
        <time dateTime={item.time} className="text-[#868C98] text-[12px]">
          {dateLabel(item.time.slice(0, 10))}
        </time>
      </div>
    </li>
  );
};
