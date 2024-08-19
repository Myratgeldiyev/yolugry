"use client";

import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import { PublicTripCard } from "@/app/components/public-trip-card";
import { TripCard } from "@/app/components/trip-card";
import { ITrips } from "@/services/trips/interfaces";
import useTripsStore from "@/shared/store/trips/tripsStore";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const Trips = ({ setIsOpen, isOpen }: P) => {
  const [trips, setTrips] = React.useState<ITrips>();
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const getTrips = useTripsStore((state) => state.searchTrips);
  const router = useRouter();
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
    <div className="w-full lg:w-[45%]  min-h-screen mb-20 shadow-lg flex flex-col-reverse justify-between lg:justify-start lg:flex-col bg-white rounded-2xl pb-8 px-3 lg:px-7">
      <div className="w-full flex items-center mt-5 overflow-x-scroll gap-x-3">
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          16
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          17
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          18
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          19
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          20
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          21
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          22
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          23
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          24
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          25
        </span>
        <span className="font-medium text-[#66667f] text-[18x] flex items-center rounded-2xl w-[80px]">
          26
        </span>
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
          <div className="w-full flex-col ">
            <div className="flex w-full lg:hidden justify-between items-center">
              <Button
                icon={
                  <Icon
                    type="arrow-right"
                    color="#000"
                    className="w-8 h-8 rotate-180"
                  />
                }
                className="!w-9 !h-9"
                onClick={() => router.back()}
              />
              <h3 className="text-[20px] font-semibold">Результаты поиска</h3>
              <Button
                icon={
                  <Icon type="filtering" color="#000" className="w-7 h-6" />
                }
                className="!w-9 !h-9"
                onClick={() => setIsOpen(!isOpen)}
              />
            </div>
            <PublicTripCard data={trips} />
          </div>
        </>
      )}
    </div>
  );
};
