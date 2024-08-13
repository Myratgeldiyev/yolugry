"use client";

import { PublicTripCard } from "@/app/components/public-trip-card";
import { TripCard } from "@/app/components/trip-card";
import { ITrips } from "@/services/trips/interfaces";
import useTripsStore from "@/shared/store/trips/tripsStore";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import React from "react";

export const Trips = () => {
  const [trips, setTrips] = React.useState<ITrips>();
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const getTrips = useTripsStore((state) => state.searchTrips);
  const searchParams = useSearchParams();
  const fromParams = searchParams?.get("fn") || "";
  const toParams = searchParams?.get("tn") || "";
  const dateParams = searchParams?.get("db") || "";
  const seatsParams = searchParams?.get("seats") || "";
  const from_cityId = searchParams?.get("from_cityId") || "";
  const to_cityId = searchParams?.get("to_cityId") || "";
  const [isOpenSort, setIsOpenSort] = React.useState<boolean>(true);
  const [windowWidth, setWindowWidth] = React.useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 0
  );
  React.useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [windowWidth]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      if (windowWidth < 1056) {
        setIsOpenSort(false);
      }
    }
  }, [windowWidth]);

  React.useEffect(() => {
    getTrips(from_cityId, to_cityId, dateParams, seatsParams).then((data) => {
      setTrips(data);
    });
  }, [getTrips, dateParams, from_cityId, to_cityId, seatsParams]);

  return (
    <div className="w-[45%] min-h-screen shadow-lg flex flex-col bg-white rounded-2xl py-8 px-7">
      <div className="w-full flex items-center overflow-x-scroll gap-x-3">
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
        <span className="font-medium text-[#66667f] text-[18x]">Today</span>
      </div>
      {notFound ? (
        <div className="w-full flex flex-col items-center mt-10 gap-y-3">
          <Image
            src="/carsv.svg"
            alt="not-found"
            width={80}
            height={80}
            className="w-[200px]"
          />
          <p
            className="font-semibold text-[20px] w-[50%] text-center
          "
          >
            По такому маршруту пока нет поездок
          </p>
        </div>
      ) : (
        <>
          <PublicTripCard data={trips} />
        </>
      )}
    </div>
  );
};
