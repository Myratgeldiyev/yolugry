"use client";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";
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
            className="w-full min-h-[200px] flex flex-col px-4 xl:px-7 py-4 bg-white rounded-2xl shadow-lg border mt-5 cursor-pointer hover:border-[--brand-100] "
            key={result.id}
          >
            <div className="h-[65%] flex items-start border-b justify-between">
              <div className="hidden xl:flex flex-col">
                <div className="flex items-center ">
                  <p className="text-[--green-200] font-medium">
                    {result.start_time.toString().padStart(2, "0")}
                  </p>
                  <div className="ml-2 flex items-center">
                    <Icon type="circle" className="w-3 h-3" />
                    <span className="h-1 bg-[--green-200] w-[70px] rounded-tr-3xl rounded-br-3xl"></span>
                  </div>
                  <p className="text-gray-500 text-[12px]">6 hours</p>
                  <div className="flex items-center mr-2">
                    <span className="h-1 bg-[--green-200] w-[70px] rounded-tl-3xl rounded-bl-3xl"></span>
                    <Icon type="circle" className="w-3 h-3" />
                  </div>
                  <p className="text-[--green-200] font-medium">
                    {result.end_time}
                  </p>
                </div>
                <div className="flex w-[350px] justify-between">
                  <div className="flex flex-col gap-y-1">
                    <h6 className="text-[--green-200] font-semibold">
                      {result.from_city.name}
                    </h6>
                    <div className="flex gap-x-1">
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300 rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4  bg-gray-300 rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-[#D47203] rounded-full p-[2px]"
                        color="white"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-y-1">
                    <h6 className="text-[--green-200] font-semibold">
                      {result.to_city.name}
                    </h6>
                    <div className="flex gap-x-1">
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300 rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-[#FFCD57] rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300  rounded-full p-[2px]"
                        color="white"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="xl:hidden flex items-center gap-x-2 ">
                <div className="flex flex-col gap-y-1">
                  <p className="text-[--green-200] font-semibold">16:00</p>
                  <span className="text-[--green-200] font-medium text-[12px]">
                    6 hours
                  </span>
                  <p className="text-[--green-200] font-semibold">18:00</p>
                </div>
                <div>
                  <div className="flex flex-col items-center ">
                    <Icon type="circle" className="w-2 h-2" />

                    <span className="h-[55px] bg-[--green-200] w-1 "></span>
                    <Icon type="circle" className="w-2 h-2" />
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 ">
                  <div>
                    <p className="text-[--green-200] font-semibold">
                      {result.from_city.name}
                    </p>
                    <div className="flex gap-x-1">
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300 rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-[#FFCD57] rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300  rounded-full p-[2px]"
                        color="white"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-[--green-200] font-semibold">
                      {result.to_city.name}
                    </p>
                    <div className="flex gap-x-1">
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300 rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-[#FFCD57] rounded-full p-[2px]"
                        color="white"
                      />
                      <Icon
                        type="walk"
                        className="w-4 h-4 bg-gray-300  rounded-full p-[2px]"
                        color="white"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <h4 className="text-[--green-200] font-semibold text-[20px] xl:text-[28px] self-start">
                {result.price}$
              </h4>
            </div>
            <div className="h-[35%] py-5 flex items-center gap-x-5">
              <Icon type="car-side" className="w-8 h-8" />
              <Image
                src="/user-avatar.svg"
                alt="user"
                className="w-[40px] h-[40px] rounded-full object-cover"
                width={80}
                height={80}
              />
              <p className="text-gray-500  border-r-2 pr-4">
                {result.driver.first_name}
              </p>
              <span className="text-gray-500 text-[12px]">
                Максимум двое сзади
              </span>
            </div>
          </Link>
        );
      })}
    </>
  );
};
