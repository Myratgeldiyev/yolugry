'use client';

import { MainSearch } from '@/app/[locale]/components/main-search';
import { Container } from '@/shared/ui/container';
import React, { useEffect, useState } from 'react';
import { Sort } from '../components/sort';
import { Trips } from '../components/trips';

export default function TripsPage() {
  const [isOpenSort, setIsOpenSort] = useState<boolean>(false);
  const [filterValue, setIsFilterValue] = React.useState<string>('');
  const [filterGoingTimeFrom, setIsFilterGoingfrom] =
    React.useState<string>('');
  const [filterGoingTimeTo, setIsFilterGoingTo] = React.useState<string>('');
  const [isFinished, setIsFinished] = React.useState<boolean>(false);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleResize = () => {
        setIsOpenSort(window.innerWidth >= 1056);
      };
      handleResize();
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, []);
  console.log(isFinished);
  return (
    <div className="w-full min-h-screen">
      <div className="w-full  mt-7  pb-5 hidden lg:flex flex-col">
        <MainSearch
          className=" mt-12 pb-3 pt-3 bg-[--orange-50]"
          isFinished={isFinished}
          setIsFinished={setIsFinished}
        />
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
            isFinished={isFinished}
            setIsOpen={setIsOpenSort}
            setIsFinished={setIsFinished}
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
