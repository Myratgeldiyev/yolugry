'use client';
import { UserBadges } from '@/shared/ui/user-badges';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';
import { Icon } from '../icon';
import { IDriverTrips } from '@/services/driver-trip/interfaces';
import { ITrips } from '@/services/trips/interfaces';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';

interface P {
  data: ITrips | undefined;
  status?: string;
}

export const PublicTripCard: FC<P> = ({ data, status }) => {
  const ui = useTranslations('UI');
  const locale = useLocale();

  return (
    <>
      {data?.results.map((trip) => {
        return (
          <Link
            href={`/${locale}/trip/${trip.id}?isDriver=${!!trip.is_driver}`}
            className={clsx(
              'w-full min-h-[180px] justify-center flex flex-col px-4 xl:px-7 py-4 bg-white transtion-all duration-100 rounded-2xl shadow-lg border mt-5 cursor-pointer hover:border-[--black-100] ',
              {
                'bg-[#E5E7EB] hover:border-[#c0c0c0] border-[#c0c0c0]':
                  trip.status === 'full',
              },
            )}
            key={trip.id}
          >
            <div className=" pb-3 flex items-start border-b justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex flex-col items-center ">
                    <Icon
                      type={'desk-way'}
                      className=""
                      color={trip.status === 'full' ? '#C0C0C0' : '#f6a643'}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 ">
                  <div>
                    <p
                      className={clsx('text-black font-semibold', {
                        'text-[#C0C0C0]': trip.status === 'full',
                      })}
                    >
                      {trip.from_city.name}
                    </p>
                  </div>
                  <div>
                    <p
                      className={clsx('text-black font-semibold', {
                        'text-[#C0C0C0]': trip.status === 'full',
                      })}
                    >
                      {trip.to_city.name}
                    </p>
                  </div>
                </div>
              </div>

              {trip.status !== 'full' && (
                <>
                  <div className="flex flex-col gap-y-1">
                    <p className="text-black font-semibold">{ui('time')}</p>
                    <span className="text-black font-medium text-[12px]">
                      {trip.start_time.slice(0, 5)}
                    </span>
                  </div>
                  <div className="flex flex-col ">
                    <h2 className="text-[--gray-150]">{ui('finalCost')}</h2>
                    <h4 className="text-[--orange-50] font-semibold text-[18px] xl:text-[28px] self-start">
                      {trip.price} TMT
                    </h4>
                  </div>
                </>
              )}
            </div>
            <div className="flex  pt-3 items-center w-full justify-between">
              <div className="flex items-center gap-x-2">
                <Image
                  src={trip.driver.avatar || '/user-avatar.svg'}
                  alt="user"
                  className="w-[40px] h-[40px] rounded-full object-cover"
                  width={80}
                  height={80}
                />
                <p
                  className={clsx('text-black font-semibold', {
                    'text-[#C0C0C0]': trip.status === 'full',
                  })}
                >
                  <span className="text-[--gray-150]">{ui('driver')}: </span>
                  {trip.driver.first_name}{' '}
                  <UserBadges
                    verified={trip.driver.verified}
                    premium={trip.driver.is_premium}
                  />
                </p>
              </div>
              <div className="flex items-center gap-1 ">
                <span className="text-[--gray-150] font-semibold">
                  {ui('freeSeats')}:
                </span>
                <p
                  className={clsx('text-black font-semibold', {
                    'text-[#C0C0C0]': trip.status === 'full',
                  })}
                >
                  {trip.status === 'full' ? (
                    <span>{ui('full')}</span>
                  ) : (
                    <span> {trip.free_seats}</span>
                  )}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </>
  );
};
