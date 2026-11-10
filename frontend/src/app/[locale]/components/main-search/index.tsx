'use client';
import { toLocalDateString } from '@/shared/lib/date';
import { DateInput } from '@/app/[locale]/components/date-input';
import { MobileSearch } from '@/app/[locale]/components/mobile-search';
import { Spinner } from '@/app/[locale]/components/spinner-loading';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { Container } from '@/shared/ui/container';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useRef } from 'react';
import { Button } from '../button';
import { Icon } from '../icon';
import { FromSearchModal } from './from-search-modal';
import { ToSearchModal } from './to-search-modal';
interface P {
  className?: string;
  isFinished?: boolean;
  setIsFinished?: (isFinished: boolean) => void;
}
export const MainSearch = ({ className, isFinished, setIsFinished }: P) => {
  const t = useTranslations('IndexPage');
  const h = useTranslations('Header');
  const m = useTranslations('Months');
  const w = useTranslations('WeekDays');
  const [fromVal, setFromVal] = React.useState<string>('');
  const [whereVal, setWhereVal] = React.useState<string>('');
  const [fromCityValue, setfromCityValue] = React.useState<string>('');
  const [toCityValue, setToCityValue] = React.useState<string>('');
  const [formattedDateVal, setFormattedDateVal] = React.useState<string>('');
  const [dateVal, setDateVal] = React.useState<string>('');
  const debounceFromVal = useDebounce(fromVal, 300);
  const debounceWhereVal = useDebounce(whereVal, 300);
  const [isOpenDate, setIsOpenDate] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(false);
  const searchParams = useSearchParams();
  const fromParams = searchParams?.get('fn') || '';
  const toParams = searchParams?.get('tn') || '';
  const dateParams = searchParams?.get('db') || '';
  const seatsParams = searchParams?.get('seats') || '';
  const [cityModal, setCityModal] = React.useState<boolean>(false);
  const [destinationModal, setDestinationModal] =
    React.useState<boolean>(false);
  const [isOpenPassenger, setIsOpenPassenger] = React.useState<boolean>(false);
  const [rotate, setRotate] = React.useState<boolean>(false);
  const [pasNum, setPasNum] = React.useState<number>(1);
  const [addColor, setAddColor] = React.useState<string>('#f6a643');
  const [minColor, setMinColor] = React.useState<string>('#6f8b90');
  const cityRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const [isLoadingFrom, setIsLoadingFrom] = React.useState<boolean>(false);
  const [isLoadingWhere, setIsLoadingWhere] = React.useState<boolean>(false);
  const { replace } = useRouter();

  // For add passenger
  const handleAddPasNum = () => {
    if (pasNum < 8) {
      setPasNum(pasNum + 1);
      setMinColor('#f6a643');
      if (pasNum + 1 === 8) {
        setAddColor('#6f8b90');
      } else {
        setAddColor('#f6a643');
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
        setMinColor('#f6a643');
        setAddColor('#f6a643');
      }
    }
  };

  const handleFromValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > 0) {
      setDestinationModal(false);

      setIsLoadingFrom(true);
    } else setIsLoadingFrom(false);
    setCityModal(e.target.value.length > 0);
    setFromVal(e.target.value);
  };
  const handleChangeValues = () => {
    if (whereVal && fromVal) {
      setFromVal(whereVal);
      setWhereVal(fromVal);
      setfromCityValue(toCityValue);
      setRotate((current) => !current);
      setToCityValue(fromCityValue);
    }
  };
  const handleWhereValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > 0) {
      setCityModal(false);
      setIsLoadingWhere(true);
    } else setIsLoadingWhere(false);
    setDestinationModal(e.target.value.length > 0);
    setWhereVal(e.target.value);
  };
  const handleSearchTakenValue = () => {
    if (fromVal && whereVal && pasNum) {
      const currentDate = dateVal || toLocalDateString(new Date());

      const generatedUrl = `/${locale}/search/trips?fn=${fromVal}&from_cityId=${fromCityValue}&tn=${whereVal}&to_cityId=${toCityValue}&db=${currentDate}&seats=${pasNum}`;

      const searchParams = new URLSearchParams(window.location.search);

      const currentFn = searchParams.get('fn');
      const currentFromCityId = searchParams.get('from_cityId');
      const currentTn = searchParams.get('tn');
      const currentToCityId = searchParams.get('to_cityId');
      const currentDb = searchParams.get('db');
      const currentSeats = searchParams.get('seats');
      localStorage.removeItem('selectedDate');
      if (
        currentFn !== fromVal ||
        currentFromCityId !== fromCityValue ||
        currentTn !== whereVal ||
        currentToCityId !== toCityValue ||
        currentDb !== currentDate ||
        currentSeats !== String(pasNum)
      ) {
        setLoading(true);
        setIsFinished?.(true);
        replace(generatedUrl);
      }
    }
  };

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

  React.useEffect(() => {
    const fromCityIdParams = searchParams?.get('from_cityId') || '';
    const toCityIdParams = searchParams?.get('to_cityId') || '';

    if (fromParams && toParams && dateParams && seatsParams) {
      setFromVal(fromParams);
      setWhereVal(toParams);
      setDateVal(dateParams);
      setPasNum(Number(seatsParams));
      setfromCityValue(fromCityIdParams);
      setToCityValue(toCityIdParams);
    } else {
      setFromVal('');
      setWhereVal('');
      setDateVal('');
      setPasNum(1);
      setfromCityValue('');
      setToCityValue('');
    }
  }, [fromParams, toParams, dateParams, seatsParams, searchParams]);

  //  for passsenger
  React.useEffect(() => {
    if (isOpenPassenger || isOpenDate) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpenPassenger, isOpenDate]);

  // for date
  React.useEffect(() => {
    if (dateVal) {
      const date = new Date(dateVal);

      const day = date.getDate();
      const month = new Intl.DateTimeFormat('en', { month: 'long' }).format(
        date,
      );
      const weekday = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(
        date,
      );
      const translatedMonth = m(`${month}`);
      const translatedWeekday = w(`${weekday}`);

      const formattedDate = `${translatedMonth} ${day}, ${translatedWeekday}`;
      setFormattedDateVal(formattedDate);
    } else {
      setFormattedDateVal(t('Today'));
    }
  }, [dateVal, t, m, w]);

  React.useEffect(() => {
    if (isOpenDate) {
      setIsOpenPassenger(false);
      setCityModal(false);
      setDestinationModal(false);
    } else {
      setIsOpenDate(false);
    }
  }, [isOpenDate, setIsOpenPassenger]);

  React.useEffect(() => {
    if (cityModal || destinationModal) {
      setIsOpenDate(false);
    }
  }, [cityModal, destinationModal]);
  React.useEffect(() => {
    if (isFinished === true) {
      setLoading(false);
    }
  }, [isFinished]);
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div
        className={clsx(
          'hidden xlg:flex  mt-10 flex-col z-10  left-0 absolute justify-center  xlg:flex-row items-center w-full   justify-between',
          className,
        )}
      >
        <Container>
          <div className="flex flex-colz h-[55px] self-center xlg:flex-row  ">
            <div className="flex flex-col h-[55px] self-center xlg:flex-row  bg-white mx-auto rounded-2xl w-full xlg:shadow-lg shadow-xl xlg:p-0 pt-3">
              <div className="flex gap-x-1 relative items-center xlg:px-2 w-full md:w-[25%] focus-within:bg-gray-200 border-b lg:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto my-2 rounded-xl ml-2">
                {isLoadingFrom ? (
                  <Spinner />
                ) : (
                  <Icon
                    type="circle-fill"
                    color="#ffcd57"
                    className="w-5 h-5 shrink-0"
                  />
                )}
                <input
                  value={fromVal}
                  ref={cityRef}
                  placeholder={t('From')}
                  aria-label={t('From')}
                  className="px-3 py-1 placeholder:text-[#6f8b90] placeholder:text-[16px] font-semibold text-[--black-100] pr-5 outline-none  w-full bg-transparent focus:rounded-xl"
                  onChange={handleFromValue}
                />
                {cityModal && (
                  <FromSearchModal
                    toCityValue={toCityValue}
                    isLoading={isLoadingFrom}
                    setIsloading={setIsLoadingFrom}
                    setCityValue={setfromCityValue}
                    params={debounceFromVal}
                    setValue={setFromVal}
                    setModalOpen={setCityModal}
                  />
                )}
                <Button
                  icon={<Icon type="change" className={clsx(' rotate-90')} />}
                  className={clsx(
                    ' xlg:border-r pr-2 rounded-none transition-all duration-300   !border-gray-200 !h-8',
                    { 'rotate-[360deg] ': rotate },
                  )}
                  onClick={handleChangeValues}
                />
              </div>
              <div className="flex gap-x-1 relative items-center xlg:px-2 w-full md:w-[25%] focus-within:bg-gray-200 border-b lg:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto my-2 rounded-xl">
                {isLoadingWhere ? (
                  <Spinner />
                ) : (
                  <Icon
                    type="circle-fill"
                    color="#ffcd57"
                    className="w-5 h-5 shrink-0"
                  />
                )}

                <input
                  ref={destinationRef}
                  value={whereVal}
                  placeholder={t('Where')}
                  aria-label={t('Where')}
                  className="px-3 py-1 placeholder:text-[#6f8b90] placeholder:text-[16px] font-semibold text-[--black-100] outline-none xlg:border-r w-full bg-transparent"
                  onChange={handleWhereValue}
                />
                {destinationModal && (
                  <ToSearchModal
                    fromCityValue={fromVal}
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
                className="flex gap-x-3 my-2 ml-2 items-center hover:bg-gray-200 cursor-pointer px-4 xlg:px-2 w-full xlg:w-[25%] focus-within:bg-gray-200 border-b lg:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto xl:rounded-xl"
                onClick={() => setIsOpenDate((current) => !current)}
              >
                <Icon
                  type="search-calendar"
                  color="#ffcd57"
                  className="w-5 h-5 shrink-0"
                />
                <div className="text-black font-semibold text-[16px]">
                  {formattedDateVal || t('Today')}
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
                className="flex  gap-x-1 items-center px-4 xlg:px-2 w-full xlg:w-[20%] focus-within:bg-gray-200 border-b lg:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto xlg:mt-0 relative cursor-pointer"
                onClick={() => {
                  (setIsOpenPassenger(true), setIsOpenDate(false));
                }}
              >
                <Icon
                  type="user"
                  color="#ffcd57"
                  className="w-5 h-5 shrink-0"
                />
                <p className="text-black font-semibold lowercase text-[16px]">
                  {pasNum} {t('Passenger')}
                </p>
                {isOpenPassenger && (
                  <>
                    <div className="passenger absolute top-0 xl:top-[50px] left-0 xlg:right-0 xlg:mt-5 p-4 xlg:rounded-lg bg-white xlg:w-[300px] shadow-lg justify-between flex items-center w-full xlg:h-auto">
                      <p className="text-black text-[14px] font-semibold">
                        {t('Passenger')}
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
                      onClick={() => {
                        setIsOpenPassenger(false);
                      }}
                    >
                      <p className="text-[22px] text-white">Next</p>
                    </button>
                  </>
                )}
              </div>
            </div>
            <Button
              title={h('Search')}
              isLoading={isFinished}
              onClick={handleSearchTakenValue}
              className="bg-[#161616] ml-2 w-full xlg:w-[20%] py-[16px] text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl  md:rounded-2xl border-none outline-none hover:brightness-50 transition-all duration-200 ease-in-out cursor-pointer h-full md:!h-[55px]"
            />
          </div>
        </Container>
      </div>
      <MobileSearch className="" />
    </Suspense>
  );
};
