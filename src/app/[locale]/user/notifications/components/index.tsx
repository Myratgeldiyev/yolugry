'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { IDriverRequest } from '@/services/driver-trip/interfaces';
import { getNotifications } from '@/services/notifications/api';
import { INotifications } from '@/services/notifications/interfaces';
import { getAccessToken } from '@/shared/lib/cookies/token';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import { useLocale } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import toast from 'react-hot-toast';
import { BaseSkeleton } from '../../../../../shared/ui/loading-skeleton/index';
interface Notification {
  id: string;
  trip_id: string | null;
  time: string;
  message: string;
  book_request: string | null;
  subscription: string | null;
  passenger: string | null;
  message_type: string;
  read: boolean;
}

interface IWebSocket {
  action: string;
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  notifications: Notification[];
}

export const Notifications = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [notification, setNotification] = React.useState<INotifications[]>([]);
  const [requests, setRequests] = React.useState<IDriverRequest[]>([]);
  const [notfound, setNotFound] = React.useState<boolean>(false);
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const getBookReq = useDriverStore((state) => state.getDriverBookReqs);
  const [message, setMessage] = React.useState<IWebSocket | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const token = getAccessToken();
  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const handleAccept = (req: string) => {
    try {
      acceptReq(req, id);
      toast.success('Request is accepted');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    }
  };
  const handleDecline = (req: string) => {
    try {
      declineReq(req, id);
      toast.success('Request is accepted');
      router.refresh();
    } catch {
      toast.error('Something went wrong');
    }
  };
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const registered = localStorage.getItem('isRegistered') || '';
      if (registered === 'true') {
        setIsRegistered(true);
      } else if (registered === 'false') {
        setIsRegistered(false);
      } else {
        setIsRegistered(false);
      }
    }
  }, []);

  React.useEffect(() => {
    getBookReq(id, locale).then((requests) => setRequests(requests));
    if (requests.length === 0) {
      setNotFound(true);
    }
  }, [getBookReq, id, requests.length, locale]);

  React.useEffect(() => {
    getNotifications().then((res) => {
      setNotification(res), console.log(res);
      setLoading(false);
    });
  }, []);

  return (
    <Suspense>
      <div className="flex flex-col lg:bg-white p-2 lg:p-8 rounded-3xl overflow-y-scroll lg:shadow-lg h-[calc(100vh-30vh)] w-full gap-5">
        <h1 className="text-[26px] lg:text-[36px] font-semibold">
          Уведомления
        </h1>

        <div className="flex flex-col w-full gap-3 ">
          {loading ? (
            <>
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
              <BaseSkeleton className="w-full !h-[55px] mt-2" />
            </>
          ) : (
            <>
              {notification?.map((item) => {
                return (
                  <>
                    {item?.book_request ? (
                      <div
                        className="flex w-full justify-between  border-b pb-5"
                        key={item?.id}
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-center gap-3">
                            <span className="w-4 h-4 rounded-full bg-[#38C793]" />
                            <h3 className="text-[--black-100] font-semibold">
                              {item.passenger?.user.first_name} спросить у вас
                              разрешение на поездку
                            </h3>
                          </div>
                          <p className="text-[#525866] ml-7 flex items-center gap-1">
                            Поездка на
                            <span className="font-bold">
                              {item?.from_city.name}-{item?.to_city.name},{' '}
                              {new Date(item?.time).toLocaleDateString()}
                            </span>
                          </p>
                          <div className="flex items-center gap-2 mt-2 ml-7">
                            <Button
                              className="!border-[#E2E4E9] font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl !text-[--black-100] border"
                              title="Reject"
                              onClick={() =>
                                handleDecline(
                                  item.book_request?.id.toString() || '',
                                )
                              }
                            />
                            <Button
                              className="font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl bg-[--orange-50]"
                              title="Accept"
                              onClick={() =>
                                handleAccept(
                                  item.book_request?.id.toString() || '',
                                )
                              }
                            />
                          </div>
                        </div>
                        <div className="flex self-end items-center gap-1">
                          <Icon type="req-calendar" color="#868C98" />
                          <p className="text-[#868C98] text-[12px]">
                            {new Date(item?.time).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div
                          className="flex w-full justify-between h-[85px] border-b pb-5"
                          key={item?.id}
                        >
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-center gap-3">
                              <span className="w-4 h-4 rounded-full bg-[#38C793]" />
                              <h3 className="text-[--black-100] font-semibold">
                                {item.passenger?.user.first_name}{' '}
                                <span className="lowercase">
                                  {item.message}
                                </span>
                              </h3>
                            </div>
                            <p className="text-[#525866] ml-7 flex items-center gap-1">
                              <span className="font-bold">
                                {new Date(item?.time).toLocaleDateString()}
                              </span>
                            </p>
                          </div>
                          <div className="flex self-end items-center gap-1">
                            <Icon type="req-calendar" color="#868C98" />
                            <p className="text-[#868C98] text-[12px]">
                              {new Date(item?.time).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                );
              })}
            </>
          )}
        </div>
      </div>
    </Suspense>
  );
};
