"use client";

import { Icon } from "@/app/components/icon";
import { TripCard } from "@/app/components/trip-card";
import { IDriverTrips } from "@/services/driver-trip/interfaces";
import { ITripResponse } from "@/services/trips/interfaces";
import useClientTripStore from "@/shared/store/client-trip/ clientStore";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Loading } from "./loading";

export const FinishedTrips = () => {
  const [driverTrips, setDriverTrips] = React.useState<IDriverTrips[]>([]);
  const [clientTrips, setClientTrips] = React.useState<IDriverTrips[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  const [notFound, setNotFound] = React.useState<boolean>(false);
  const getDriverTripHistory = useDriverStore(
    (state) => state.getDriverTripHistory
  );
  const getClientTripHistory = useClientTripStore(
    (state) => state.getClientsTripHistory
  );

  React.useEffect(() => {
    setLoading(true);

    Promise.all([getDriverTripHistory(), getClientTripHistory()])
      .then(([driverTripsData, clientTripsData]) => {
        setDriverTrips(driverTripsData);
        setClientTrips(clientTripsData);

        if (driverTripsData.length === 0 && clientTripsData.length === 0) {
          setNotFound(true);
        } else {
          setNotFound(false);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [getDriverTripHistory, getClientTripHistory]);

  return (
    <div className="w-full h-full flex flex-col">
      {loading ? (
        <Loading />
      ) : (
        <>
          {notFound ? (
            <div className="w-full flex flex-col gap-5 h-[calc(100vh-20vh)]  items-center justify-center">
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
              <TripCard data={driverTrips} />
              <TripCard data={clientTrips} />
            </>
          )}
        </>
      )}
    </div>
  );
};
