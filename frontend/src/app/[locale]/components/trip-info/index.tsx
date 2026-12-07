'use client';
import { UserBadges } from '@/shared/ui/user-badges';

import { startChat } from '@/services/chat/api';
import { cancelDriverTrip } from '@/services/driver-trip/api';
import { IDriverRequest } from '@/services/driver-trip/interfaces';
import { ITripResponse } from '@/services/trips/interfaces';
import useClientTripStore from '@/shared/store/client-trip/ clientStore';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import useTripsStore from '@/shared/store/trips/tripsStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';
import { Button } from '../button';
import { CancelTrip } from '../cancel-trip';
import { DriverBookRequest } from '../driver-book-request';
import { Icon } from '../icon';
import { SendReqModal } from '../send-req-modal';

export const TripInfo = () => {
  const ui = useTranslations('UI');
  // data objects
  const [tripId, setTripId] = React.useState<string>('');
  const [userId, setUserId] = React.useState<string>('');

  // for modals
  const [isOpenShow, setIsOpenShow] = React.useState<boolean>(false);
  const [isOpenModal, setIsOpenModal] = React.useState<boolean>(false);
  const [isOpenMenu, setIsOpenMenu] = React.useState<boolean>(false);
  const [isOpenCancel, setIsOpenCancel] = React.useState<boolean>(false);
  const [isOpenDelete, setIsOpenDelete] = React.useState<boolean>(false);

  // for trip
  const [trip, setTrip] = React.useState<ITripResponse>();
  const loading = !trip?.id;
  // Anyone who is not this trip's driver sees the passenger view.
  const client = trip ? trip.is_driver === false : false;
  const [requests, setRequests] = React.useState<IDriverRequest[]>([]);

  // feature
  const searchparams = useSearchParams();
  const { replace, push } = useRouter();
  const chatT = useTranslations('Chat');
  const [openingChat, setOpeningChat] = React.useState(false);
  // Get or create the trip chat; a driver names the passenger.
  const openChat = async (passengerId?: string) => {
    if (!trip) return;
    setOpeningChat(true);
    try {
      const chat = await startChat(trip.id.toString(), passengerId);
      push(`/${locale}/messages/${chat.id}`);
    } catch {
      toast.error(chatT('ChatStartFailed'));
      setOpeningChat(false);
    }
  };
  const locale = useLocale();
  const params = useParams<{ id: string }>();
  // Old links used /trip/source?id=…; keep them working.
  const id =
    params.id && params.id !== 'source'
      ? params.id
      : searchparams.get('id') || '';
  const isDriver = searchparams.get('isDriver') || '';
  const t = useTranslations('IndexPage');
  const b = useTranslations('TripStatus');
  // api requests
  const deleteTrip = useDriverStore((state) => state.deleteTrip);
  const getBookReq = useDriverStore((state) => state.getDriverBookReqs);
  const getTripById = useTripsStore((state) => state.getTripById);
  const getDriverTrip = useDriverStore((state) => state.getDriverTripById);

  const driverPassenger = (phone: string) => {
    localStorage.setItem('currentPassenger', phone);
  };

  // Driver for requests
  const handleShowReq = (id: string, tripId: string) => {
    setUserId(id);
    setTripId(tripId);
    console.log(tripId);
    setIsOpenShow(true);
  };
  // For driver delete the trip
  const handleDeleteDriverTrip = (id: string) => {
    deleteTrip(id);
    replace(`/${locale}/user/trips`);
  };

  // For driver cancel the trip
  const handleCancelDriverTrip = (id: string) => {
    const data = new FormData();
    data.append('status', 'cancelled');
    cancelDriverTrip(id, data);
    replace(`/${locale}/user/trips`);
  };
  // for client cancel request

  const cancelBookReq = useClientTripStore((state) => state.cancelBookReq);
  const handleCancelBookReq = (id: string) => {
    const data = new FormData();
    data.append('person_count', '1');
    data.append('wait_hours', '1');
    cancelBookReq(id, data);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.modal')) {
      setIsOpenMenu(false);
    }
  };

  React.useEffect(() => {
    if (isOpenMenu) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpenMenu]);

  React.useEffect(() => {
    if (trip?.is_driver) {
      getBookReq(id, locale).then((requests) => setRequests(requests));
    }
  }, [getBookReq, id, trip?.is_driver, locale]);

  // Both endpoints return the trip in any status (planned, finished, cancelled).
  React.useEffect(() => {
    if (!id) return;
    // Links without ?isDriver (e.g. a shared URL) open the public view.
    if (isDriver === 'true') {
      getDriverTrip(id, locale).then((trip) => setTrip(trip));
    } else {
      getTripById(id, locale).then((trip) => setTrip(trip));
    }
  }, [isDriver, getDriverTrip, getTripById, id, locale]);

  let button;
  if (trip?.status === 'active') {
    button = (
      <Button
        title={b('Active trip')}
        icon={<Icon type="thunder" color="#fff" className="w-5 h-5" />}
        className="bg-[#21BE79] rounded-3xl  h-[32px] min-w-[120px] px-0! max-w-[220px]  py-0! mt-4"
      />
    );
  } else if (trip?.status === 'completed') {
    button = (
      <Button
        title={b('Completed trip')}
        icon={<Icon type="completed-trip" color="#fff" className="w-5 h-5" />}
        className="border border-green-400! text-green-400! min-w-[160px] max-w-[220px] h-[35px] mt-4"
      />
    );
  } else if (trip?.status === 'cancelled') {
    button = (
      <Button
        title={b('Cancelled trip')}
        icon={<Icon type="cancel-trip" className="w-4 h-4" />}
        className=" bg-[#E54545] rounded-[80px]!  min-w-[160px] max-w-[220px] h-[32px] mt-4"
      />
    );
  } else if (trip?.status === 'verifying') {
    button = (
      <Button
        title={b('Trip under review')}
        icon={<Icon type="verify-trip" className="w-4 h-4" />}
        className=" bg-[#FFB356] rounded-[80px]!  min-w-[160px] max-w-[220px] h-[32px] mt-4"
      />
    );
  } else if (trip?.status === 'full') {
    button = (
      <Button
        title={b('Full')}
        icon={<Icon type="full-trip" className="w-4 h-4" />}
        className=" bg-[#898989] rounded-[80px]! w-[120px] h-[32px] mt-4"
      />
    );
  } else if (trip?.status === 'continue') {
    button = (
      <Button
        title={b('Trip in progress')}
        icon={<Icon type="thunder" color="#fff" className="w-5 h-5" />}
        className="bg-[#4585E5] rounded-3xl  h-[32px] min-w-[120px] px-0! max-w-[220px]  py-0! mt-4"
      />
    );
  }

  return (
    <div className="w-full flex relative flex-col ">
      {isOpenShow ? (
        <DriverBookRequest
          setIsOpen={setIsOpenShow}
          id={userId}
          requestId={tripId}
          onDone={() => {
            getDriverTrip(id, locale).then((trip) => setTrip(trip));
            getBookReq(id, locale).then((requests) => setRequests(requests));
          }}
        />
      ) : (
        <>
          <div className="w-full flex items-center justify-between">
            {loading ? (
              <BaseSkeleton className="w-full h-[50px]!" />
            ) : (
              <h1 className="text-[20px] lg:text-[32px] font-semibold">
                {t('TripInformation')}
              </h1>
            )}
            <Button
              className={clsx('w-9 h-9', {
                hidden:
                  trip?.status === 'cancelled' || trip?.status === 'completed',
              })}
              icon={<Icon type="menu" className="w-8 h-8" color="#000" />}
              onClick={() => setIsOpenMenu((current) => !current)}
            />
          </div>
          {loading ? (
            <BaseSkeleton className="h-[50px]! w-[200px] rounded-3xl! mt-3" />
          ) : (
            <>{button}</>
          )}
          <div className="flex w-full gap-2 items-center mt-5 relative">
            <Icon type="desk-way" color="#f6a643" />
            <div className="flex flex-col w-full  relative">
              <div className="flex w-full items-center ">
                {loading ? (
                  <BaseSkeleton className="w-[100px] h-4!" />
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="text-[18px]  font-semibold">
                      {trip?.from_city.name}
                    </h3>
                    <p className="text-(--gray-150) text-[12px]">
                      {`(${trip?.from_city.region.name})`}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex w-full items-center ">
                {loading ? (
                  <BaseSkeleton className="w-[100px] h-4! mt-2" />
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="text-[18px]  font-semibold">
                      {trip?.to_city.name}
                    </h3>
                    <p className="text-(--gray-150) text-[12px]">
                      {`(${trip?.to_city.region.name})`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center w-full border-b border-t mt-3 py-3 justify-between">
            <div className="flex flex-col w-[30%] items-center border-r ">
              {loading ? (
                <>
                  <BaseSkeleton className="w-[80px] h-3!" />
                  <BaseSkeleton className="w-[60px] h-3! mt-2" />
                </>
              ) : (
                <>
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.start_time}
                  </p>
                  <span className="text-(--gray-150)">{trip?.date}</span>
                </>
              )}
            </div>
            <div className="flex flex-col w-[30%] items-center border-r ">
              {loading ? (
                <>
                  <BaseSkeleton className="w-[80px] h-3!" />
                  <BaseSkeleton className="w-[60px] h-3! mt-2" />
                </>
              ) : (
                <>
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.max_passengers}
                  </p>
                  <span className="text-(--gray-150)">{t('total places')}</span>
                </>
              )}
            </div>
            <div className="flex flex-col w-[30%] items-center ">
              {loading ? (
                <>
                  <BaseSkeleton className="w-[80px] h-3!" />
                  <BaseSkeleton className="w-[60px] h-3! mt-2" />
                </>
              ) : (
                <>
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.price} TMT
                  </p>
                  <span className="text-(--gray-150)">{t('for a place')}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
            {trip?.is_driver && (
              <>
                <h3 className="text-[18px] lg:text-[22px] font-semibold mb-1">
                  {t('Requests')}
                </h3>
                {requests.length > 0 ? (
                  <>
                    {requests.map((req) => {
                      return (
                        <div
                          key={req.id}
                          className="flex cursor-pointer items-center gap-3 w-full justify-between"
                          onClick={() => handleShowReq(req.user.id, req.id)}
                        >
                          <div className="flex items-center gap-3">
                            <Image
                              src={req.user.avatar || '/user-avatar.svg'}
                              alt=""
                              width={80}
                              height={80}
                              className="w-[60px] h-[60px] rounded-full"
                            />
                            <div className="flex flex-col gap-2">
                              <h4>{req.user.first_name}</h4>
                              <p className="text-(--gray-150)">
                                {'👤 '.repeat(req.person_count).trim()}
                                {req.message ? ` · ${req.message}` : ''}
                              </p>
                            </div>
                          </div>
                          <Button
                            icon={
                              <Icon
                                type="arrow-right"
                                className="w-12 h-12"
                                color="#161616"
                              />
                            }
                            className="w-9 h-9"
                          />
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <p className="text-(--gray-150) text-[18px]">
                    {t('No travel requests')}
                  </p>
                )}
              </>
            )}
          </div>
          {isDriver === 'true' && (trip?.passengers.length ?? 0) > 0 && (
            <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
              <h3 className="text-[18px] lg:text-[22px] font-semibold">
                {t('Passengers')}
              </h3>

              {trip.passengers.length > 0 ? (
                <>
                  {trip?.passengers.map((passenger) => {
                    return (
                      <div
                        key={passenger.id}
                        className="flex items-center w-full gap-2"
                      >
                        <Link
                          onClick={() =>
                            driverPassenger(passenger.user.phone.toString())
                          }
                          href={`/${locale}/show-driver/client?id=${passenger.user.id}`}
                          className="flex items-center flex-1 min-w-0 justify-between cursor-pointer"
                        >
                          <div className="flex gap-5 items-center">
                            <Image
                              src={passenger.user.avatar || '/user-avatar.svg'}
                              alt=""
                              className="w-[40px] lg:w-[60px] h-[40px] lg:h-[60px] rounded-full"
                              width={80}
                              height={80}
                            />
                            <h3 className="font-semibold">
                              {passenger.user.first_name}
                            </h3>
                          </div>
                          <Icon
                            type="arrow-right"
                            color="#000"
                            className="w-9 lg:w-12 h-9 lg:h-12"
                          />
                        </Link>
                        <button
                          type="button"
                          disabled={openingChat}
                          onClick={() => openChat(passenger.user.id.toString())}
                          aria-label={`${chatT('MessagePassenger')}: ${passenger.user.first_name}`}
                          className="shrink-0 p-2 rounded-xl hover:bg-gray-100 disabled:opacity-50"
                        >
                          <Icon
                            type="message"
                            color="#000"
                            className="w-6 h-6"
                          />
                        </button>
                        {trip.status === 'completed' && (
                          <Link
                            href={`/${locale}/comment/send/passenger?tripId=${trip.id}&toUserId=${passenger.user.id}`}
                            aria-label={`${ui('leaveReview')}: ${passenger.user.first_name}`}
                            className="shrink-0 p-2 rounded-xl hover:bg-gray-100"
                          >
                            <Icon
                              type="star"
                              color="#FFBF3C"
                              className="w-6 h-6"
                            />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="text-(--gray-150) text-[18px]">
                  {t('Do not have any passenger yet!')}
                </div>
              )}
            </div>
          )}

          <div className="flex w-full flex-col gap-3 mt-5 ">
            {loading ? (
              <div className="flex items-center gap-3">
                <BaseSkeleton className="w-[40px] lg:w-[60px] h-[40px]! lg:h-[60px]! rounded-full!" />
                <BaseSkeleton className="w-[60px] h-4!" />
              </div>
            ) : (
              <>
                <h3 className="text-[18px] lg:text-[22px] font-semibold">
                  {t('Driver')}
                </h3>
                <Link
                  href={`/${locale}/show-driver/driver?id=${trip?.driver.id}`}
                  className="flex items-center w-full justify-between cursor-pointer"
                >
                  <div className="flex gap-5 items-center">
                    <Image
                      src={trip?.driver.avatar || '/user-avatar.svg'}
                      alt=""
                      className="w-[40px] lg:w-[60px] h-[40px] lg:h-[60px] rounded-full"
                      width={80}
                      height={80}
                    />
                    <h3 className="text-[18px] font-semibold flex flex-wrap items-center gap-2">
                      {trip?.driver.first_name}
                      <UserBadges
                        verified={trip?.driver.verified}
                        premium={trip?.driver.is_premium}
                      />
                    </h3>
                  </div>
                  <Icon
                    type="arrow-right"
                    color="#000"
                    className="w-9 lg:w-12 h-9 lg:h-12"
                  />
                </Link>
              </>
            )}
            <div className="flex items-center w-full mt-3 justify-between cursor-pointer">
              <div className="flex gap-5 items-center">
                <div className="w-[40px] lg:w-[60px] ">
                  <Icon
                    type="car"
                    className="w-8 h-8 ml-1 lg:w-12 lg:h-12 "
                    color="#000"
                  />
                </div>

                {loading ? (
                  <BaseSkeleton className="w-[200px] h-5!" />
                ) : (
                  <h3 className="text-[18px]  font-semibold">
                    {trip?.car.model.name},{trip?.car.model.brand.name}
                  </h3>
                )}
              </div>
            </div>
            {client &&
            trip?.status === 'active' &&
            !['pending', 'accepted'].includes(
              trip?.my_booking?.status ?? '',
            ) ? (
              <Button
                title={ui('book')}
                className="bg-(--orange-50) text-ink! rounded-xl! w-full mt-3"
                onClick={() => setIsOpenModal((current) => !current)}
              />
            ) : null}{' '}
            {client &&
              trip?.status !== 'cancelled' &&
              ['pending', 'accepted'].includes(
                trip?.my_booking?.status ?? '',
              ) && (
                <Button
                  title={chatT('MessageDriver')}
                  icon={
                    <Icon type="message" color="#000" className="w-5 h-5" />
                  }
                  disabled={openingChat}
                  className="border border-[#E2E4E9]! text-black! rounded-xl! w-full mt-3 gap-2"
                  onClick={() => openChat()}
                />
              )}
          </div>
          {isOpenModal && (
            <SendReqModal
              id={id}
              setIsOpen={setIsOpenModal}
              onBooked={() =>
                getTripById(id, locale).then((trip) => setTrip(trip))
              }
            />
          )}
          {isOpenMenu && (
            <div className="min-w-[150px]  border z-10 bg-white flex flex-col rounded-xl shadow-lg absolute top-[50px] right-0">
              {client && (
                <>
                  <Button
                    title={t('Cancel trip')}
                    className="w-full  text-red-500! self-start! "
                    onClick={() => {
                      (setIsOpenCancel((current) => !current),
                        setIsOpenMenu(false));
                    }}
                  />
                  {trip?.instant_booking === false && (
                    <Button
                      title={ui('cancelBooking')}
                      className="w-full  text-red-500! self-start! "
                      onClick={() => handleCancelBookReq(trip.id.toString())}
                    />
                  )}
                  {trip?.status === 'completed' && (
                    <>
                      <Link
                        href={`/${locale}/comment/send/driver?id=${trip?.driver.id}&tripId=${trip?.id}`}
                      >
                        <Button
                          title={t('Send comment')}
                          className="w-full text-black!"
                        />
                      </Link>
                    </>
                  )}
                </>
              )}
              {isDriver === 'true' && (
                <div className="flex flex-col w-full">
                  <Button
                    title={t('Delete')}
                    className="w-full text-red-500!"
                    onClick={() => setIsOpenDelete((current) => !current)}
                  />
                </div>
              )}
            </div>
          )}
          {isOpenCancel && (
            <CancelTrip
              isOpen={isOpenCancel}
              setIsopen={setIsOpenCancel}
              id={id}
              avatar={trip?.driver.avatar}
              user={trip?.driver.first_name}
              from_city={trip?.from_city.name}
              to_city={trip?.to_city.name}
              date={trip?.date}
            />
          )}
          {isOpenDelete && (
            <div className="flex flex-col absolute top-0 bottom-0 left-0 bg-black/25 right-0 px-4 py-3 items-center gap-3   justify-center z-20 rounded-xl">
              <div className="flex flex-col gap-3 min-w-[400px] items-center rounded-xl p-4 bg-white">
                <h2>{ui('confirmDeleteTrip')}</h2>
                <div className="flex flex-col gap-2 w-full">
                  <Button
                    className="rounded-xl! h-[45px] w-full border text-(--black-50) border-(--black-50)!"
                    title={ui('cancel')}
                    onClick={() => setIsOpenDelete(false)}
                  />
                  <Button
                    className="rounded-xl! h-[45px] w-full bg-red-500"
                    title={ui('delete')}
                    onClick={() =>
                      handleDeleteDriverTrip(trip?.id.toString() || '')
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
