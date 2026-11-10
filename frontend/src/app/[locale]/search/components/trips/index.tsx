'use client';
import { parseLocalDate, toLocalDateString } from '@/shared/lib/date';

import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { PublicTripCard } from '@/app/[locale]/components/public-trip-card';
import { IClosesTrip, ITrips } from '@/services/trips/interfaces';
import useTripsStore from '@/shared/store/trips/tripsStore';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import { LoadingTripCard } from '../loading/loading-trip-card';
import { Pagination } from '../pagination';

interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  filterValue?: string;
  filterGoingTimeFrom?: string;
  isFinished: boolean;
  filterGoingTimeTo?: string;
  setIsFinished: (val: boolean) => void;
}

export const Trips = ({
  setIsOpen,
  isOpen,
  filterValue,
  filterGoingTimeFrom,
  filterGoingTimeTo,
  isFinished,
  setIsFinished,
}: P) => {
  const [trips, setTrips] = React.useState<ITrips>();
  const [closestTrips, setClosestTrips] = React.useState<IClosesTrip[]>([]);
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<string>('');
  const [scrollPosition, setScrollPosition] = React.useState<number>(0);
  const [maxScrollWidth, setMaxScrollWidth] = React.useState<number>(0);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const getTrips = useTripsStore((state) => state.searchTrips);
  const getClosestTrips = useTripsStore((state) => state.getClosesTrips);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [page, setPage] = React.useState<number>(1);
  const [limit, setLimit] = React.useState<number>(10);
  const from_cityId = searchParams?.get('from_cityId') || '';
  const to_cityId = searchParams?.get('to_cityId') || '';
  const dateParams = searchParams?.get('db') || '';
  const seatsParams = searchParams?.get('seats') || '';
  const t = useTranslations('Filter');
  const ui = useTranslations('UI');
  const [isOpenSort, setIsOpenSort] = React.useState<boolean>(true);
  const [windowWidth, setWindowWidth] = React.useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 0,
  );
  // Close the filter panel when the window becomes narrow.
  const isNarrow = windowWidth > 0 && windowWidth < 1056;
  const [wasNarrow, setWasNarrow] = React.useState(false);
  if (isNarrow !== wasNarrow) {
    setWasNarrow(isNarrow);
    if (isNarrow) setIsOpenSort(false);
  }

  // for language
  const l = useTranslations('SearchMonths');

  // for date
  const handleDateClick = (date: string) => {
    setSelectedDate(date);

    setNotFound(false);
    const updatedSearchParams = new URLSearchParams(searchParams.toString());
    updatedSearchParams.set('db', date);

    const newUrl = `${
      window.location.pathname
    }?${updatedSearchParams.toString()}`;

    router.push(newUrl);
  };
  // for scroll
  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 100;
      const newPosition =
        direction === 'left'
          ? Math.max(0, scrollPosition - scrollAmount)
          : Math.min(maxScrollWidth, scrollPosition + scrollAmount);

      scrollRef.current.scrollTo({
        left: newPosition,
        behavior: 'smooth',
      });

      setScrollPosition(newPosition);
    }
  };

  // For date set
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
      l('Jan'),
      l('Feb'),
      l('Mar'),
      l('Apr'),
      l('May'),
      l('Jun'),
      l('Jul'),
      l('Aug'),
      l('Sep'),
      l('Oct'),
      l('Nov'),
      l('Dec'),
    ];
    return months[month];
  };

  const getDatesWithResults = () => {
    const datesWithResults = new Set<string>();
    trips?.results.forEach((trip) => {
      const tripDate = trip.date.slice(0, 10);
      datesWithResults.add(tripDate);
    });
    return datesWithResults;
  };

  // for dropdown closing
  React.useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [windowWidth]);

  // Follow the date in the URL (the date strip updates it too).
  const [syncedDateParam, setSyncedDateParam] = React.useState<string | null>(
    null,
  );
  if (syncedDateParam !== dateParams) {
    setSyncedDateParam(dateParams);
    setSelectedDate(dateParams);
  }

  const tripsKey = [
    from_cityId,
    to_cityId,
    selectedDate || dateParams,
    seatsParams,
    limit,
    page,
    filterValue,
    filterGoingTimeFrom,
    filterGoingTimeTo,
  ].join('|');
  const loading = loadedKey !== tripsKey;

  // for get the trips
  React.useEffect(() => {
    const dateToUse = selectedDate || dateParams;

    getTrips(
      from_cityId,
      to_cityId,
      dateToUse,
      seatsParams,
      limit.toString(),
      page.toString(),
      filterValue,
      filterGoingTimeFrom,
      filterGoingTimeTo,
    ).then((data) => {
      setTrips(data);
      setIsFinished(false);

      if (data.results.length <= 0) {
        setNotFound(true);
      } else {
        setNotFound(false);
      }
      setLoadedKey(tripsKey);
    });
  }, [
    getTrips,
    dateParams,
    selectedDate,
    tripsKey,
    from_cityId,
    to_cityId,
    seatsParams,
    page,
    filterValue,
    filterGoingTimeFrom,
    filterGoingTimeTo,
    limit,
    setIsFinished,
  ]);

  // for scrolling
  React.useEffect(() => {
    if (scrollRef.current) {
      setMaxScrollWidth(
        scrollRef.current.scrollWidth - scrollRef.current.clientWidth,
      );
    }
  }, [scrollRef]);

  // for closest trips check if is yes or no

  React.useEffect(() => {
    if (dateParams) {
      const startDate = parseLocalDate(dateParams);
      const endDate = new Date(startDate);
      const data = new FormData();
      endDate.setDate(startDate.getDate() + 13);
      const startTime = toLocalDateString(startDate);
      const endTime = toLocalDateString(endDate);

      // Store signature: (..., start_time_to, start_time_from).
      getClosestTrips(
        from_cityId,
        to_cityId,
        seatsParams || '1',
        startTime,
        endTime,
        filterGoingTimeTo,
        filterGoingTimeFrom,
      ).then((data) => {
        // Only marks days with trips; the trip list decides "not found".
        setClosestTrips(data);
      });
    }
  }, [
    dateParams,
    from_cityId,
    to_cityId,
    seatsParams,
    getClosestTrips,
    filterGoingTimeFrom,
    filterGoingTimeTo,
  ]);

  return (
    <div className="w-full lg:w-[45%] min-h-screen lg:h-[calc(100vh-50vh)] lg:min-h-auto lg:max-h-[calc(100vh-50vh)] mb-20 shadow-lg flex justify-between lg:justify-start flex-col bg-white rounded-2xl pb-8 px-3 lg:px-7">
      <div
        className={clsx('w-full flex-col  lg:justify-between', {
          'lg:h-full': !notFound,
        })}
      >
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
          <h3 className="text-[20px] font-semibold">{t('Search results')}</h3>
          <Button
            icon={<Icon type="filtering" color="#000" className="w-7 h-6" />}
            className="!w-9 !h-9"
            onClick={() => setIsOpen(!isOpen)}
          />
        </div>
        <div className="relative w-full flex items-center justify-center mt-5">
          <button
            className="absolute left-0  rounded-full"
            aria-label={ui('previous')}
            onClick={() => handleScroll('left')}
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
              const dateString = toLocalDateString(date);
              const isActive = selectedDate === dateString;
              const monthName = formatMonth(date.getMonth());

              const closestTripExists = closestTrips.some(
                (trip) => trip.date === dateString && trip.exists,
              );

              return (
                <span
                  key={dateString}
                  className={`relative font-semibold text-[#66667f] text-[14px] h-[40px] px-2 py-1 flex items-center justify-center rounded-3xl min-w-[85px] cursor-pointer ${
                    isActive ? 'bg-[#ECECEC] text-black' : 'bg-transparent'
                  }`}
                  onClick={() => handleDateClick(dateString)}
                >
                  {closestTripExists && (
                    <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
                  )}
                  {date.getDate()} {monthName}
                </span>
              );
            })}
          </div>
          <button
            className="absolute top-0 right-0  rounded-full"
            aria-label={ui('next')}
            onClick={() => handleScroll('right')}
          >
            <Icon type="arrow-right" color="#000" className="w-8 h-8" />
          </button>
        </div>
        {loading ? <LoadingTripCard /> : <PublicTripCard data={trips} />}
      </div>

      {notFound && (
        <div
          className={clsx(
            'w-full flex flex-col justify-center h-full items-center mt-10 gap-y-3',
            { hidden: isFinished },
          )}
        >
          <Image
            src="/trip/not-found-trip.svg"
            alt="not-found"
            width={80}
            height={80}
            className="w-[60%]"
          />
          <p className="font-semibold text-[18px] lg:text-[28px] w-[80%] lg:w-[50%] text-center">
            {t('No trips available for this route yet')}
          </p>
        </div>
      )}

      <Pagination
        previous={trips?.previous || 0}
        next={trips?.next || 0}
        totalItems={trips?.count || 10}
        currentPage={page}
        setLimit={setLimit}
        setPage={setPage}
      />
    </div>
  );
};
