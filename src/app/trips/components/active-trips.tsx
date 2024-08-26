import Image from "next/image";
import { Loading } from "./loading";
import React from "react";
import { IDriverTrips } from "@/services/driver-trip/interfaces";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import { TripCard } from "@/app/components/trip-card";
import useClientTripStore from "@/shared/store/client-trip/ clientStore";

export const ActiveTrips = () => {
  const [driverTrips, setDriverTrips] = React.useState<IDriverTrips[]>([]);
  const [clientTrips, setClientTrips] = React.useState<IDriverTrips[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const getDriverTrips = useDriverStore((state) => state.getDriverTrips);
  const getClientTrips = useClientTripStore((state) => state.getClientsTrips);

  React.useEffect(() => {
    setLoading(true);

    Promise.all([getDriverTrips(), getClientTrips()])
      .then(([driverTripsData, clientTripsData]) => {
        const activeDriverTrips = driverTripsData.filter(
          (trip) =>
            !["completed", "verifying", "cancelled"].includes(trip.status)
        );
        const activeClientTrips = clientTripsData.filter(
          (trip) =>
            !["completed", "verifying", "cancelled"].includes(trip.status)
        );
        setDriverTrips(activeDriverTrips);
        setClientTrips(activeClientTrips);

        if (activeDriverTrips.length === 0 && activeClientTrips.length === 0) {
          setNotFound(true);
        } else {
          setNotFound(false);
        }
      })
      .catch((error) => {
        console.error("Error fetching trips:", error);
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [getDriverTrips, getClientTrips]);

  return (
    <div className="w-full max-h-[calc(100vh-20vh)] mt-1 pb-12 lg:pb-0 overflow-y-scroll flex flex-col">
      {loading ? (
        <Loading />
      ) : notFound ? (
        <div className="w-full flex flex-col gap-5 h-full items-center justify-center">
          <Image
            src="/my_trips.svg"
            alt="empty"
            width={100}
            height={100}
            className="w-full lg:w-[70%]"
          />
          <h3 className="text-center w-[70%] text-black text-[18px] lg:text-[24px] font-semibold">
            Тут будут отображаться ваши отмененные поездки
          </h3>
        </div>
      ) : (
        <>
          {driverTrips.map((trip) => (
            <TripCard key={trip.id} data={driverTrips} />
          ))}
          {clientTrips.map((trip) => (
            <TripCard key={trip.id} data={clientTrips} />
          ))}
        </>
      )}
    </div>
  );
};
