"use client";
import Image from "next/image";
import Link from "next/link";
import React, { FC } from "react";
import { Icon } from "../icon";
import { IDriverTrips } from "@/services/driver-trip/interfaces";
import { ITrips } from "@/services/trips/interfaces";

interface P {
  data: IDriverTrips[] | undefined;
  status?: string;
}

export const TripCard: FC<P> = ({ data, status }) => {
  return (
    <>
      {data?.map((result) => {
        return (
          <Link
            href={`/trip/source?id=${result.id}`}
            className="w-full min-h-[180px] justify-center flex flex-col px-4 xl:px-7 py-4 bg-white transtion-all duration-100 rounded-2xl shadow-lg border mt-5 cursor-pointer hover:border-[--black-100] "
            key={result.id}
          >
            <div className=" pb-3 flex items-start border-b justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex flex-col items-center ">
                    <Icon type={"desk-way"} className="" color="#f6a643" />
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 ">
                  <div>
                    <p className="text-black font-semibold">
                      {result.from_city.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-black font-semibold">
                      {result.to_city.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-y-1">
                <p className="text-black font-semibold">Time</p>
                <span className="text-black font-medium text-[12px]">
                  {result.start_time.slice(0, 5)}
                </span>
              </div>
              <div className="flex flex-col ">
                <h2 className="text-[--gray-150]">Final cost</h2>
                <h4 className="text-[--orange-50] font-semibold text-[18px] xl:text-[28px] self-start">
                  {result.price} TMT
                </h4>
              </div>
            </div>
            <div className="flex  pt-3 items-center w-full justify-between">
              <div className="flex items-center gap-x-2">
                <Image
                  src={result.driver.avatar || "/user-avatar.svg"}
                  alt="user"
                  className="w-[40px] h-[40px] rounded-full object-cover"
                  width={80}
                  height={80}
                />
                <p className="text-black font-semibold  ">
                  <span className="text-[--gray-150]">Driver: </span>
                  {result.driver.first_name}
                </p>
              </div>
              <div className="flex items-center gap-1 ">
                <span className="text-[--gray-150] font-semibold">
                  Free seats:
                </span>
                <p className="text-black font-semibold  ">
                  {result.free_seats}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </>
  );
};
