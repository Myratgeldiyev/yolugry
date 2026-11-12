'use client';
import { UserBadges } from '@/shared/ui/user-badges';
import { IDriverTrips } from '@/services/driver-trip/interfaces';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';
import { Icon } from '../icon';

interface P {
  data: IDriverTrips[] | undefined;
  status?: string;
}

export const TripCard: FC<P> = ({ data, status }) => {
  const locale = useLocale();
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');
  return (
    <>
      {data?.map((result) => {
        return (
          <Link
            href={`/${locale}/trip/${result.id}?isDriver=${!!result.is_driver}`}
            className={clsx(
              'w-full min-h-[180px] justify-center flex flex-col px-4 xl:px-7 py-4 bg-white transtion-all duration-100 rounded-2xl border mt-5 cursor-pointer hover:border-[--black-100] ',
              {
                'bg-[#E5E7EB] hover:border-[#c0c0c0] border-[#c0c0c0]':
                  result.status === 'full',
              },
            )}
            key={result.id}
          >
            <div className=" pb-3 flex items-start border-b justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex flex-col items-center ">
                    <Icon
                      type={'desk-way'}
                      className=""
                      color={result.status === 'full' ? '#C0C0C0' : '#f6a643'}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 ">
                  <div>
                    <p
                      className={clsx('text-black font-semibold', {
                        'text-[#C0C0C0]': result.status === 'full',
                      })}
                    >
                      {result.from_city.name}
                    </p>
                  </div>
                  <div>
                    <p
                      className={clsx('text-black font-semibold', {
                        'text-[#C0C0C0]': result.status === 'full',
                      })}
                    >
                      {result.to_city.name}
                    </p>
                  </div>
                </div>
              </div>

              {result.status !== 'full' && (
                <>
                  <div className="flex flex-col gap-y-1">
                    <p className="text-black font-semibold">{t('Time')}</p>
                    <span className="text-black font-medium text-[12px]">
                      {result.start_time.slice(0, 5)}
                    </span>
                  </div>
                  <div className="flex flex-col ">
                    <h2 className="text-[--gray-150]">{t('Final cost')}</h2>
                    <h4 className="text-[--orange-50] font-semibold text-[18px] xl:text-[28px] self-start">
                      {result.price} TMT
                    </h4>
                  </div>
                </>
              )}
            </div>
            <div className="flex  pt-3 items-center w-full justify-between">
              <div className="flex items-center gap-x-2">
                <Image
                  src={result.driver.avatar || '/user-avatar.svg'}
                  alt="user"
                  className="w-[40px] h-[40px] rounded-full object-cover"
                  width={80}
                  height={80}
                />
                <p
                  className={clsx('text-black font-semibold', {
                    'text-[#C0C0C0]': result.status === 'full',
                  })}
                >
                  <span className="text-[--gray-150]">{t('Driver:')} </span>
                  {result.driver.first_name}{' '}
                  <UserBadges
                    verified={result.driver.verified}
                    premium={result.driver.is_premium}
                  />
                </p>
              </div>
              <div className="flex items-center gap-1 ">
                <span className="text-[--gray-150] font-semibold">
                  {ui('freeSeats')}:
                </span>
                <p
                  className={clsx('text-black font-semibold', {
                    'text-[#C0C0C0]': result.status === 'full',
                  })}
                >
                  {result.status === 'full' ? (
                    <span>{t('Full')}</span>
                  ) : (
                    <span> {result.free_seats}</span>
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
