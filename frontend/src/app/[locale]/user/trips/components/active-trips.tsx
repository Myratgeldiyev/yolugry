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

export const ActiveTrips = ({ filter }: P) => {
  const ui = useTranslations('UI');
  const [driverTrips, setDriverTrips] = React.useState<IDriverTrips[]>([]);
  const [clientTrips, setClientTrips] = React.useState<IDriverTrips[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const locale = useLocale();
  const getDriverTrips = useDriverStore((state) => state.getDriverTrips);
  const getClientTrips = useClientTripStore((state) => state.getClientsTrips);

  React.useEffect(() => {
    setLoading(true);
    setNotFound(false);

    const fetchTrips = async () => {
      try {
        if (filter === 'driver') {
          const driverTripsData = await getDriverTrips(locale);
          const activeDriverTrips = driverTripsData.filter(
            (trip) => !['completed', 'cancelled'].includes(trip.status),
          );
          setDriverTrips(activeDriverTrips);
          setClientTrips([]);
          setNotFound(activeDriverTrips.length === 0);
        } else if (filter === 'client') {
          const clientTripsData = await getClientTrips();
          const activeClientTrips = clientTripsData.filter(
            (trip) => !['completed', 'cancelled'].includes(trip.status),
          );
          setClientTrips(activeClientTrips);
          setDriverTrips([]);
          setNotFound(activeClientTrips.length === 0);
        } else {
          setDriverTrips([]);
          setClientTrips([]);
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
  }, [filter, getDriverTrips, getClientTrips, locale]);

  return (
    <div className="w-full max-h-[calc(100vh-25vh)] lg:max-h-auto mt-1 pb-12 lg:pb-0 h-[calc(100vh-25vh)] lg:h-[calc(100vh-30vh)] flex flex-col">
      {loading ? (
        <Loading />
      ) : notFound ? (
        <div className="w-full flex flex-col gap-5 h-full lg:mt-8 items-center justify-center">
          <Image
            src="/my_trips.svg"
            alt="empty"
            width={100}
            height={100}
            className="w-full sm:w-[70%]"
          />
          <h3 className="text-center w-[70%] text-black text-[18px] lg:text-[24px] font-semibold">
            {ui('emptyActive')}
          </h3>
        </div>
      ) : (
        <>
          {filter === 'driver' &&
            driverTrips.map((_, idx) => (
              <TripCard key={idx} data={driverTrips} />
            ))}
          {filter === 'client' &&
            clientTrips.map((_, idx) => (
              <TripCard key={idx} data={clientTrips} />
            ))}
        </>
      )}
    </div>
  );
};
