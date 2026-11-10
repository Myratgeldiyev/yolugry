'use client';
import { toLocalDateString } from '@/shared/lib/date';
import { useDebounce } from '@/shared/hooks/useDebounce';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Button } from '../button';
import { Icon } from '../icon';
import { MobileSearch } from '../mobile-search';
import { DateInput } from '../date-input';
import { Spinner } from '../spinner-loading';
import { FromSearchModal } from '../main-search/from-search-modal';
import { ToSearchModal } from '../main-search/to-search-modal';

interface P {
  className?: string;
}

export const SearchInput = ({ className }: P) => {
  const [fromVal, setFromVal] = useState<string>('');
  const [whereVal, setWhereVal] = useState<string>('');
  const [fromCityValue, setfromCityValue] = useState<string>('');
  const [toCityValue, setToCityValue] = useState<string>('');
  const [dateVal, setDateVal] = useState<string>('');
  const [formattedDateVal, setFormattedDateVal] = useState<string>('');
  const debounceFromVal = useDebounce(fromVal, 500);
  const debounceWhereVal = useDebounce(whereVal, 500);
  const [isOpenDate, setIsOpenDate] = useState<boolean>(false);
  const [cityModal, setCityModal] = useState<boolean>(false);
  const [destinationModal, setDestinationModal] = useState<boolean>(false);
  const [isOpenPassenger, setIsOpenPassenger] = useState<boolean>(false);
  const [pasNum, setPasNum] = useState<number>(1);
  const [addColor, setAddColor] = useState<string>('#01aff5');
  const [minColor, setMinColor] = useState<string>('#6f8b90');

  const cityRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const [isLoadingFrom, setIsLoadingFrom] = useState<boolean>(false);
  const [isLoadingWhere, setIsLoadingWhere] = useState<boolean>(false);
  const { replace, refresh } = useRouter();

  const handleClickOutside = (e: MouseEvent) => {
    if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
      setIsOpenDate(false);
    }
    if (!(e.target as HTMLElement).closest('.city') && cityRef.current) {
      setCityModal(false);
    }
    if (
      !(e.target as HTMLElement).closest('.destination') &&
      destinationRef.current
    ) {
      setDestinationModal(false);
    }
    if (!(e.target as HTMLElement).closest('.passenger') && cityRef.current) {
      setIsOpenPassenger(false);
    }
  };

  useEffect(() => {
    if (isOpenPassenger || isOpenDate) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpenPassenger, isOpenDate]);

  const handleFromValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > 0) {
      setIsLoadingFrom(true);
    } else setIsLoadingFrom(false);
    setCityModal(e.target.value.length > 0);
    setFromVal(e.target.value);
  };

  const handleWhereValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > 0) {
      setIsLoadingWhere(true);
    } else setIsLoadingWhere(false);
    setDestinationModal(e.target.value.length > 0);
    setWhereVal(e.target.value);
  };

  const handleAddPasNum = () => {
    if (pasNum < 8) {
      setPasNum(pasNum + 1);
      setMinColor('#01aff5');
      if (pasNum + 1 === 8) {
        setAddColor('#6f8b90');
      } else {
        setAddColor('#01aff5');
      }
    }
  };

  const handleRemovePasNum = () => {
    if (pasNum > 1) {
      setPasNum(pasNum - 1);
      if (pasNum - 1 === 1) {
        setMinColor('#6f8b90');
      } else if (pasNum < 1) {
        setMinColor('#6f8b90');
      } else {
        setMinColor('#01aff5');
        setAddColor('#01aff5');
      }
    }
  };

  const handleSearchTakenValue = () => {
    if (fromVal && whereVal && dateVal && pasNum) {
      replace(
        `/search/trips?fn=${fromVal}&from_cityId=${fromCityValue}&tn=${whereVal}&to_cityId=${toCityValue}&db=${dateVal}&seats=${pasNum}`,
      );
      refresh();
    }
  };

  useEffect(() => {
    if (dateVal) {
      const date = new Date(dateVal);
      const formattedDate = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        weekday: 'long',
      }).format(date);
      setFormattedDateVal(formattedDate);
    } else {
      setFormattedDateVal('Today');
    }
  }, [dateVal]);
  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <div
          className={clsx(
            'hidden xlg:flex flex-col justify-center  xlg:flex-row items-center w-full xl:px-[160px] xlg:px-[20px] ll:px-[190px] left-0 right-0 absolute  z-10 bottom-[-85px] xlg:bottom-[-25px] px-8 justify-between',
            className,
          )}
        >
          <div className="flex flex-col max-h-[60px] self-center xlg:flex-row bg-white mx-auto rounded-2xl w-[80%] xlg:shadow-lg shadow-xl xlg:p-0 pt-3">
            <div
              className={clsx(
                'flex gap-x-1 relative items-center px-4 xlg:px-2 w-full xlg:w-[30%] focus-within:bg-gray-200 border-b rounded-xl xl:!border-none xlg:pb-0 transition-all duration-200 xlg:ml-2 h-[56px] m-2 xlg:h-auto xl:rounded-tl-xl xl:rounded-bl-xl',
              )}
            >
              {isLoadingFrom ? (
                <Spinner />
              ) : (
                <Icon
                  type="circle-fill"
                  color="#6f8b90"
                  className="w-5 h-5 shrink-0"
                />
              )}
              <input
                value={fromVal}
                ref={cityRef}
                placeholder="From"
                aria-label="From"
                className="px-3 py-1 placeholder:text-[#6f8b90] placeholder:text-[16px] placeholder:font-semibold text-[#6f8b90] pr-5 outline-none xlg:border-r w-full bg-transparent focus:rounded-xl"
                onChange={handleFromValue}
              />
              {cityModal && (
                <FromSearchModal
                  isLoading={isLoadingFrom}
                  setIsloading={setIsLoadingFrom}
                  setCityValue={setfromCityValue}
                  params={debounceFromVal}
                  setValue={setFromVal}
                  setModalOpen={setCityModal}
                />
              )}
            </div>
            <div className="flex gap-x-1 relative items-center xlg:px-2 w-full xlg:w-[30%] focus-within:bg-gray-200 border-b xl:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto my-2 rounded-xl">
              {isLoadingWhere ? (
                <Spinner />
              ) : (
                <Icon
                  type="circle-fill"
                  color="#6f8b90"
                  className="w-5 h-5 shrink-0"
                />
              )}

              <input
                ref={destinationRef}
                value={whereVal}
                placeholder="Where"
                aria-label="Where"
                className="px-3 py-1 placeholder:text-[#6f8b90] placeholder:text-[16px] placeholder:font-semibold text-[#6f8b90] outline-none xlg:border-r w-full bg-transparent"
                onChange={handleWhereValue}
              />
              {destinationModal && (
                <ToSearchModal
                  isLoading={isLoadingWhere}
                  setIsloading={setIsLoadingWhere}
                  setCityValue={setToCityValue}
                  params={debounceWhereVal}
                  setValue={setWhereVal}
                  setModalOpen={setDestinationModal}
                />
              )}
            </div>
            <div
              className="flex gap-x-3 my-2 ml-2 items-center hover:bg-gray-200 cursor-pointer px-4 xlg:px-2 w-full xlg:w-[25%] focus-within:bg-gray-200 border-b xl:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto xl:rounded-xl"
              onClick={() => setIsOpenDate((current) => !current)}
            >
              <Icon
                type="search-calendar"
                color="#6f8b90"
                className="w-5 h-5 shrink-0"
              />
              <div className="text-[--green-100] font-semibold text-[16px]">
                {formattedDateVal || 'Today'}
              </div>
            </div>
            {isOpenDate && (
              <div ref={dateRef}>
                <DateInput
                  setIsOpen={setIsOpenDate}
                  onDateSelect={(date) =>
                    setDateVal(date ? toLocalDateString(date) : '')
                  }
                />
              </div>
            )}
            <div
              className="flex  gap-x-1 items-center px-4 xlg:px-2 w-full xlg:w-[20%] focus-within:bg-gray-200 border-b xl:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto xlg:mt-0 relative cursor-pointer"
              onClick={() => setIsOpenPassenger(true)}
            >
              <Icon type="user" color="#6f8b90" className="w-5 h-5 shrink-0" />
              <p className="text-[#6f8b90] font-semibold text-[16px]">
                {pasNum} passenger
              </p>
              {isOpenPassenger && (
                <>
                  <div className="dropdown absolute top-0 xl:top-[50px] left-0 xlg:right-0 xlg:mt-5 p-4 xlg:rounded-lg bg-white xlg:w-[300px] shadow-lg justify-between flex items-center w-full xlg:h-auto">
                    <p className="text-[#6f8b90] text-[14px] font-semibold">
                      Passengers
                    </p>
                    <div className="flex gap-x-5">
                      <div onClick={handleRemovePasNum}>
                        <Icon
                          type="min circle"
                          color={minColor}
                          className="cursor-pointer"
                        />
                      </div>
                      {pasNum}
                      <div onClick={handleAddPasNum}>
                        <Icon
                          type="add circle"
                          color={addColor}
                          className="cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    className="xlg:hidden bg-[--brand-100] w-full bottom-[-40px] left-0 h-[40px] absolute items-center rounded-br-2xl rounded-bl-2xl pt-3 flex justify-center"
                    onClick={() => setIsOpenPassenger(false)}
                  >
                    <p className="text-[22px] text-white">Next</p>
                  </button>
                </>
              )}
            </div>
            <Button
              title="Search"
              onClick={handleSearchTakenValue}
              className="bg-[--brand-100] w-full xlg:w-[20%] py-[16px] text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl xlg:rounded-bl-none xlg:rounded-tr-2xl xlg:rounded-br-2xl border-none outline-none hover:brightness-50 transition-all duration-200 ease-in-out cursor-pointer h-full xlg:h-[60px]"
            />
          </div>
        </div>
        <MobileSearch className="" />
      </Suspense>
    </>
  );
};
