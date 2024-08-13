"use client";

import Image from "next/image";
import { Button } from "../button";
import { Icon } from "../icon";
import useTripsStore from "@/shared/store/trips/tripsStore";
import React, { useState } from "react";
import { ITripResponse } from "@/services/trips/interfaces";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import useClientTripStore from "@/shared/store/client-trip/ clientStore";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";

export const TripInfo = () => {
  const [trip, setTrip] = React.useState<ITripResponse>();
  const [loading, setLoading] = React.useState<boolean>(true);
  const getTripById = useTripsStore((state) => state.getTripById);
  const getClientTripHistoryById = useClientTripStore(
    (state) => state.getClientTripHistoryById
  );
  const getDriverTripHistoryById = useDriverStore(
    (state) => state.getDriverTripHistoryById
  );
  const searchparams = useSearchParams();
  const id = searchparams.get("id") || "";
  React.useEffect(() => {
    getTripById(id).then((trip) => setTrip(trip));
    if (trip?.status === "") {
      getClientTripHistoryById(id).then((trip) => setTrip(trip));
      console.log("Trip is not founde");
    }
    setLoading(false);
  }, [getTripById, getClientTripHistoryById]);
  let button;
  if (trip?.status === "active") {
    button = (
      <Button
        title="Поездка активные"
        className="border !border-[--brand-100] !text-[--brand-100] w-[160px] h-[35px] mt-4"
      />
    );
  } else if (trip?.status === "completed") {
    button = (
      <Button
        title="Поездка виполнение"
        className="border !border-green-400 !text-green-400 w-[160px] h-[35px] mt-4"
      />
    );
  } else if (trip?.status === "cancelled") {
    button = (
      <Button
        title="Поездка отменена"
        className="border !border-red-600 !text-red-600 w-[160px] h-[35px] mt-4"
      />
    );
  }
  return (
    <div className="w-full flex flex-col ">
      {loading ? (
        <BaseSkeleton className="w-full min-h-screen" />
      ) : (
        <>
          <h1 className="text-[38px] font-semibold">Информация о поездке</h1>
          {button}
          <div className="flex flex-col w-full gap-5 mt-5 relative">
            <div className="flex flex-col left-0 top-0 w-[50px] items-center absolute z-10">
              <Icon type="circle" color="#7445f6" className="w-5 h-5" />
              <span className="h-[50px] w-1 bg-[--purple-50]" />
              <Icon type="circle" color="#7445f6" className="w-5 h-5" />
            </div>
            <div className="flex w-full items-center ml-16">
              <div className="flex flex-col">
                <h3 className="text-[26px] font-semibold">
                  {trip?.from_city.name}
                </h3>
                <p className="text-[--gray-150]">
                  {trip?.from_city.region.name}
                </p>
              </div>
            </div>
            <div className="flex w-full items-center ml-16">
              <div className="flex flex-col">
                <h3 className="text-[26px] font-semibold">
                  {trip?.to_city.name}
                </h3>
                <p className="text-[--gray-150]">{trip?.to_city.region.name}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center w-full border-b border-t mt-12 py-3 justify-between">
            <div className="flex flex-col w-[30%] items-center border-r ">
              <p className="text-[26px] font-semibold">{trip?.start_time}</p>
              <span className="text-[--gray-150]">{trip?.date}</span>
            </div>
            <div className="flex flex-col w-[30%] items-center border-r ">
              <p className="text-[26px] font-semibold">
                {trip?.max_passengers}
              </p>
              <span className="text-[--gray-150]">мест всего</span>
            </div>
            <div className="flex flex-col w-[30%] items-center ">
              <p className="text-[26px] font-semibold">{trip?.price}</p>
              <span className="text-[--gray-150]">за место</span>
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
            <h3 className="text-[22px] font-semibold">Запросы</h3>
            <p className="text-[--gray-150] text-[18px]">
              Нет запросов на поездку
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
            <h3 className="text-[22px] font-semibold">Пассажиры</h3>
            <p className="text-[--gray-150] text-[18px]">Нет пассажиров</p>
          </div>
          <div className="flex w-full flex-col gap-3 mt-5 ">
            <h3 className="text-[22px] font-semibold">Водитель</h3>
            <Link
              href={""}
              className="flex items-center w-full justify-between cursor-pointer"
            >
              <div className="flex gap-5 items-center">
                <Image
                  src={trip?.driver.avatar || "/user-avatar.svg"}
                  alt="user"
                  className="w-[60px] h-[60px] rounded-full"
                  width={80}
                  height={80}
                />
                <h3 className="text-[18px] font-semibold">Yunus</h3>
              </div>
              <Icon type="arrow-right" color="#000" className="w-12 h-12" />
            </Link>
            <div className="flex items-center w-full mt-3 justify-between cursor-pointer">
              <div className="flex gap-5 items-center">
                <Icon type="car" className="w-8 h-8 " color="#000" />

                <h3 className="text-[18px] font-semibold">
                  {/* {trip?.car.brand},{trip?.car.model},{trip?.car.year} */}
                </h3>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
