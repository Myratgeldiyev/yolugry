'use client';
import { EmptyState } from '@/shared/ui/empty-state';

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
  // Which filter/locale the current list belongs to; anything else = loading.
  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const locale = useLocale();
  const loading = loadedKey !== `${filter}|${locale}`;
  const getDriverTripHistory = useDriverStore(
    (state) => state.getDriverTripHistory,
  );
  const getClientTripHistory = useClientTripStore(
    (state) => state.getClientsTripHistory,
  );

  React.useEffect(() => {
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
        setLoadedKey(`${filter}|${locale}`);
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
            <EmptyState title={ui('emptyCanceled')} />
          ) : (
            <>
              {filter === 'driver' && <TripCard data={cancelledDriverTrips} />}
              {filter === 'client' && <TripCard data={cancelledClientTrips} />}
            </>
          )}
        </>
      )}
    </div>
  );
};
