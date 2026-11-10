'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { IAverage } from '@/services/trips/interfaces';
import { IUserCarResponse } from '@/services/user/interfaces';
import { getAccessToken } from '@/shared/lib/cookies/token';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import useUserStore from '@/shared/store/user/userStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import React from 'react';
import useTripsStore from '../../../../shared/store/trips/tripsStore';
import { DateTime } from './date-time';
import { FromCity } from './from-city';
import { Price } from './price';
import { SeatsTrips } from './seats-trip-';
import { StartTime } from './start-time';
import { ToCity } from './to-city';

export const FillTripInfo = () => {
  const ui = useTranslations('UI');
  const t = useTranslations('IndexPage');
  const l = useTranslations('CreateTrip');
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [layout, setLayout] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [priceLoading, setPriceLoading] = React.useState<boolean>(false);
  const [instantBooking, setInstantBooking] = React.useState<boolean>(false);
  const [fromCity, setFromCity] = React.useState<string>('');
  const [fromCityName, setFromCityName] = React.useState<string>('');
  const [toCityName, setToCityName] = React.useState<string>('');
  const [toCity, setToCity] = React.useState<string>('');
  const [date, setDate] = React.useState<string>('');
  const [startTime, setStartTime] = React.useState<string>('');
  const [seats, setSeats] = React.useState<string>('');
  const [price, setPrice] = React.useState<string>('');
  const [carId, setCarId] = React.useState<string>('');
  const [avarege, setAvarege] = React.useState<IAverage>();
  const [isAvarege, setIsAvarege] = React.useState<boolean>(true);
  const [userCar, setUserCar] = React.useState<IUserCarResponse>();
  const [isCarAvailable, setIscarAvailble] = React.useState<boolean>(false);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();
  const getUserCar = useUserStore((state) => state.getUserCars);
  const router = useRouter();
  const getAvaregePrice = useTripsStore((state) => state.getAvaregePrice);

  const locale = useLocale();
  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    }
  }, [accessToken]);

  React.useEffect(() => {
    if (!fromCity || !toCity) return;
    getAvaregePrice(fromCity, toCity).then((res) => setAvarege(res));
  }, [fromCity, toCity, getAvaregePrice]);
  const createTrip = useDriverStore((state) => state.createTrip);

  const handleTripCreation = async () => {
    try {
      setLoading(true);
      const data = new FormData();
      data.append('from_city_id', fromCity);
      data.append('to_city_id', toCity);
      data.append('date', date.split('T')[0]);
      data.append('start_time', startTime);
      data.append('end_time', startTime);
      data.append('price', price);
      data.append('car_id', userCar?.id ?? '');
      data.append('instant_booking', instantBooking ? 'true' : 'false');
      data.append('max_passengers', seats);
      const response = await createTrip(data);
      sessionStorage.setItem('trip_id', response.id.toString());
      router.replace(`/${locale}/trip/source?id=${response.id}&isDriver=true`);
    } catch (error) {
      // Old task 235: errors were swallowed and the button spun forever.
      toast.error(
        (error as { message?: string })?.message || 'Could not create the trip',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  React.useEffect(() => {
    setLayout(false);
  }, [layout]);

  React.useEffect(() => {
    if (fromCity && toCity && date && startTime && price && seats) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [fromCity, toCity, date, startTime, price, carId, instantBooking, seats]);

  React.useEffect(() => {
    if (price) {
      const timer = setTimeout(() => {
        setIsAvarege(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [price]);

  React.useEffect(() => {
    const fetchUserCar = async () => {
      try {
        const userCarResponse = await getUserCar();
        if (userCarResponse?.id) {
          setUserCar(userCarResponse);
        } else {
          router.replace(`/${locale}/user/car`);
        }
      } catch (error) {
        router.replace(`/${locale}/user/car`);
      }
    };

    fetchUserCar();
  }, [getUserCar, locale, router]);

  return (
    <div className="w-full h-full flex flex-col justify-center">
      {isRegistered ? (
        <>
          <Button
            onClick={handleBack}
            className="!self-start w-10 lg:hidden !px-0 !ml-0"
            icon={
              <Icon
                type="narrow-right"
                color="#000"
                className="rotate-180 w-8 h-8 "
              />
            }
          />
          {loading ? (
            <>
              <BaseSkeleton className="w-[200px] !h-11" />
            </>
          ) : (
            <>
              <h1 className="text-[20px] font-semibold">{t('CreateTrip')}</h1>
            </>
          )}
          <div className="flex flex-col gap-3 mt-4">
            <div className="flex flex-col lg:flex-row gap-3 ">
              <FromCity
                setValue={setFromCity}
                toValue={toCity}
                setFromCityName={setFromCityName}
              />
              <ToCity
                setValue={setToCity}
                fromValue={fromCity}
                setToCityName={setToCityName}
              />
            </div>
            <div className="flex flex-col lg:flex-row gap-3 ">
              <DateTime setValue={setDate} />
              <StartTime setValue={setStartTime} />
            </div>
            <div className="flex flex-col items-start w-full gap-1">
              <h2 className="text-[16px] font-semibold">
                {ui('averagePrice')}
              </h2>
              {avarege && avarege.average_value ? (
                <p className="">
                  {l('In the direction of your choice')} {fromCityName} -{' '}
                  {toCityName} {l('average fare per passenger between:')}
                  <span className="text-[--orange-50]">
                    {avarege.average_value} TMT
                  </span>
                </p>
              ) : (
                <p className="text-[#737373]">
                  {l('There is no average road price')}
                </p>
              )}
            </div>
            <div className="flex flex-col lg:flex-row gap-3 ">
              <SeatsTrips setValue={setSeats} />
              <Price setValue={setPrice} />
            </div>
            <div className=" flex items-center w-full">
              {instantBooking ? (
                <Button
                  icon={
                    <Icon
                      type="check-fill"
                      color="#f6a643"
                      className="w-6 h-6"
                    />
                  }
                  onClick={() => setInstantBooking(false)}
                />
              ) : (
                <Button
                  icon={
                    <Icon type="square" color="#f6a643" className="w-6 h-6" />
                  }
                  onClick={() => setInstantBooking(true)}
                />
              )}
              <div className="">
                <p className=" text-[16px] font-medium">
                  {t('EnableInstantBooking')}
                </p>
                <p className="text-[#525866] text-[12px]">
                  {l(
                    'Accepting booking without the passenger sending you a request',
                  )}
                </p>
              </div>
            </div>
            <Button
              onClick={handleTripCreation}
              disabled={disabled}
              isLoading={loading}
              title={t('CreateTrip')}
              className="disabled:!bg-[#ECECEC] disabled:!opacity-50 !bg-[--orange-50] !rounded-xl mt-3 disabled:!text-[#737373]"
            />
          </div>
        </>
      ) : (
        <div className="w-full h-full flex flex-col gap-3 text-center items-center justify-center">
          <h1 className="text-[20px] w-[85%] font-semibold">
            {t('LoginRequiredToAddTrip')}
          </h1>
          <Link href="/register" className="w-full">
            <Button
              title="Login"
              className="!bg-[--black-100] h-[55px] text-[22px] font-semibold  w-full"
            />
          </Link>
        </div>
      )}
    </div>
  );
};
