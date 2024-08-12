"use client";

import React from "react";
import { Sort } from "../components/sort";
import { MainSearch } from "@/app/components/main-search";
import { Container } from "@/shared/ui/container";
import { Trips } from "../components/trips";

export default function TripsPage() {
  const [isOpenSort, setIsOpenSort] = React.useState<boolean>(true);

  return (
    <div className="w-full min-h-screen">
      <div className="w-full bg-[--purple-50] mt-10 pb-5">
        <MainSearch className="z-20 mt-0 pb-5" />
      </div>
      <Container>
        <div className="flex mt-[120px] w-full gap-x-8">
          <Sort setIsOpen={setIsOpenSort} isOpen={isOpenSort} />
          <Trips />
        </div>
      </Container>
    </div>
  );
}
