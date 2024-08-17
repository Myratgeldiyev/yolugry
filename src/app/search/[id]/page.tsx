"use client";

import React, { useEffect, useState } from "react";
import { Sort } from "../components/sort";
import { MainSearch } from "@/app/components/main-search";
import { Container } from "@/shared/ui/container";
import { Trips } from "../components/trips";

export default function TripsPage() {
  const [isOpenSort, setIsOpenSort] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        setIsOpenSort(window.innerWidth >= 1056);
      };

      // Set the initial state based on the current window size
      handleResize();

      // Listen for resize events
      window.addEventListener("resize", handleResize);

      // Clean up the event listener on component unmount
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }
  }, []);

  return (
    <div className="w-full min-h-screen">
      <div className="w-full bg-[--purple-50] mt-10 pb-5 hidden lg:flex flex-col">
        <MainSearch className="z-20 mt-0 pb-5" />
      </div>
      <Container>
        <div className="flex  lg:mt-[120px] fixed lg:static left-0  h-screen z-30 w-full gap-x-8">
          <Sort setIsOpen={setIsOpenSort} isOpen={isOpenSort} />
          <Trips setIsOpen={setIsOpenSort} isOpen={isOpenSort} />
        </div>
      </Container>
    </div>
  );
}
