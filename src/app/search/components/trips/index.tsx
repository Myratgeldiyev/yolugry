"use client";

import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import { PublicTripCard } from "@/app/components/public-trip-card";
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
  const [selectedDate, setSelectedDate] = React.useState<string>("");
  const [scrollPosition, setScrollPosition] = React.useState<number>(0);
  const [maxScrollWidth, setMaxScrollWidth] = React.useState<number>(0);
  const scrollRef = React.useRef<HTMLDivElement>(null);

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

  React.useEffect(() => {
    if (scrollRef.current) {
      setMaxScrollWidth(
        scrollRef.current.scrollWidth - scrollRef.current.clientWidth
      );
    }
  }, [scrollRef]);

  const handleDateClick = (date: string) => {
    setSelectedDate(date);
    console.log("Selected date:", date);
  };

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 100;
      const newPosition =
        direction === "left"
          ? Math.max(0, scrollPosition - scrollAmount)
          : Math.min(maxScrollWidth, scrollPosition + scrollAmount);

      scrollRef.current.scrollTo({
        left: newPosition,
        behavior: "smooth",
      });

      setScrollPosition(newPosition);
    }
  };

  const getDatesForNextWeek = () => {
    const dates = [];
    const today = new Date();
    const oneWeekLater = new Date(today);
    oneWeekLater.setDate(today.getDate() + 14);

    for (
      let date = new Date(today);
      date <= oneWeekLater;
      date.setDate(date.getDate() + 1)
    ) {
      dates.push(new Date(date));
    }

    return dates;
  };

  const formatMonth = (month: number) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return months[month];
  };

  return (
    <div className="w-full lg:w-[45%] min-h-screen mb-20 shadow-lg flex flex-col-reverse justify-between lg:justify-start lg:flex-col bg-white rounded-2xl pb-8 px-3 lg:px-7">
      <div className="relative w-full flex items-center justify-center mt-5">
        <button
          className="absolute left-0 z-10 rounded-full"
          onClick={() => handleScroll("left")}
        >
          <Icon
            type="arrow-right"
            color="#000"
            className="w-8 h-8 rotate-180"
          />
        </button>
        <div
          ref={scrollRef}
          className="flex overflow-scroll max-w-[83%] gap-x-1 scrollbar-hide"
          onScroll={() => {
            if (scrollRef.current) {
              setScrollPosition(scrollRef.current.scrollLeft);
            }
          }}
        >
          {getDatesForNextWeek().map((date) => {
            const dateString = date.toISOString().split("T")[0];
            const isActive = selectedDate === dateString;
            const monthName = formatMonth(date.getMonth());
            return (
              <span
                key={dateString}
                className={`font-semibold text-[#66667f] text-[14px] h-[40px] px-2 py-1 flex items-center justify-center rounded-3xl min-w-[85px] cursor-pointer ${
                  isActive ? "bg-[#ECECEC] text-black" : "bg-transparent"
                }`}
                onClick={() => handleDateClick(dateString)}
              >
                {date.getDate()} {monthName}
              </span>
            );
          })}
        </div>
        <button
          className="absolute top-0 right-0 z-10 rounded-full"
          onClick={() => handleScroll("right")}
        >
          <Icon type="arrow-right" color="#000" className="w-8 h-8" />
        </button>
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
          <p className="font-semibold text-[20px] w-[50%] text-center">
            По такому маршруту пока нет поездок
          </p>
        </div>
      ) : (
        <>
          <div className="w-full flex-col">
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
