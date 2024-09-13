"use client";

import React, { useEffect, useState } from "react";
import { Sort } from "../components/sort";
import { MainSearch } from "@/app/[locale]/components/main-search";
import { Container } from "@/shared/ui/container";
import { Trips } from "../components/trips";

export default function TripsPage() {
  const [isOpenSort, setIsOpenSort] = useState<boolean>(false);
  const [filterValue, setIsFilterValue] = React.useState<string>("");
  const [filterGoingTimeFrom, setIsFilterGoingfrom] =
    React.useState<string>("");
  const [filterGoingTimeTo, setIsFilterGoingTo] = React.useState<string>("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        setIsOpenSort(window.innerWidth >= 1056);
      };
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }
  }, []);

  return (
    <div className="w-full min-h-screen">
      <div className="w-full  mt-7  pb-5 hidden lg:flex flex-col">
        <MainSearch className=" mt-12 pb-3 pt-3 bg-[--orange-50]" />
      </div>
      <Container>
        <div className="flex  lg:mt-[120px] fixed lg:static left-0  h-screen z-30 w-full gap-x-8">
          <Sort
            setGoingTimeFrom={setIsFilterGoingfrom}
            setGoingTimeTo={setIsFilterGoingTo}
            setIsOpen={setIsOpenSort}
            isOpen={isOpenSort}
            setIsFilterValue={setIsFilterValue}
          />
          <Trips
            setIsOpen={setIsOpenSort}
            isOpen={isOpenSort}
            filterValue={filterValue}
            filterGoingTimeFrom={filterGoingTimeFrom}
            filterGoingTimeTo={filterGoingTimeTo}
          />
        </div>
      </Container>
    </div>
  );
}
