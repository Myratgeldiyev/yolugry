'use client';

import { TripCard } from '@/app/[locale]/components/trip-card';
import { IDriverTrips } from '@/services/driver-trip/interfaces';
import useClientTripStore from '@/shared/store/client-trip/ clientStore';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';
import { Loading } from './loading';

interface P {
  filter: string;
}

export const CanceledTrips = ({ filter }: P) => {
  const ui = useTranslations('UI');
  const [cancelledDriverTrips, setCancelledDriverTrips] = React.useState<
    IDriverTrips[]
  >([]);
  const [cancelledClientTrips, setCancelledClientTrips] = React.useState<
    IDriverTrips[]
  >([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const locale = useLocale();
  const getDriverTripHistory = useDriverStore(
    (state) => state.getDriverTripHistory,
  );
  const getClientTripHistory = useClientTripStore(
    (state) => state.getClientsTripHistory,
  );

  React.useEffect(() => {
    setLoading(true);
    setNotFound(false);

    const fetchTrips = async () => {
      try {
        if (filter === 'driver') {
          const driverTripsData = await getDriverTripHistory(locale);
          const cancelledDriverTripsData = driverTripsData.filter(
            (trip) => trip.status === 'cancelled',
          );
          setCancelledDriverTrips(cancelledDriverTripsData);
          setCancelledClientTrips([]);
          setNotFound(cancelledDriverTripsData.length === 0);
        } else if (filter === 'client') {
          const clientTripsData = await getClientTripHistory();
          const cancelledClientTripsData = clientTripsData.filter(
            (trip) => trip.status === 'cancelled',
          );
          setCancelledClientTrips(cancelledClientTripsData);
          setCancelledDriverTrips([]);
          setNotFound(cancelledClientTripsData.length === 0);
        } else {
          setCancelledDriverTrips([]);
          setCancelledClientTrips([]);
          setNotFound(true);
        }
      } catch (error) {
        console.error('Error fetching trips:', error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [filter, getDriverTripHistory, getClientTripHistory, locale]);

  return (
    <div className="w-full max-h-[calc(100vh-25vh)] lg:max-h-[calc(100vh-30vh)] mt-1 pb-12 lg:pb-0 h-[calc(100vh-25vh)] lg:h-[calc(100vh-30vh)] flex flex-col">
      {loading ? (
        <Loading />
      ) : (
        <>
          {notFound ? (
            <div className="w-full flex flex-col gap-5 h-[calc(100vh-20vh)] items-center justify-center">
              <Image
                src="/my_trips.svg"
                alt="empty"
                width={100}
                height={100}
                className="w-full sm:w-[70%]"
              />
              <h3 className="text-center w-[70%] text-black text-[18px] lg:text-[24px] font-semibold">
                {ui('emptyCanceled')}
              </h3>
            </div>
          ) : (
            <>
              {filter === 'driver' &&
                cancelledDriverTrips.map((_, idx) => (
                  <TripCard key={idx} data={cancelledDriverTrips} />
                ))}
              {filter === 'client' &&
                cancelledClientTrips.map((_, idx) => (
                  <TripCard key={idx} data={cancelledClientTrips} />
                ))}
            </>
          )}
        </>
      )}
    </div>
  );
};
