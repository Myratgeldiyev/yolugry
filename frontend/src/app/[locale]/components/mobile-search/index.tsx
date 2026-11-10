'use client';
import { parseLocalDate, toLocalDateString } from '@/shared/lib/date';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { Container } from '@/shared/ui/container';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { Suspense, useRef, useState } from 'react';
import { SearchHistory } from '../../search/components/search-history';
import { MobDateInput } from '../mob-date-input';
import { FromSearchModal } from './from-search-pop-up';
import { ToSearchModal } from './to-search-pop-up';

export const MobileSearch = ({ className }: { className: string }) => {
  const [isOpenFrom, setIsOpenFrom] = useState<boolean>(false);
  const [isOpenWhere, setIsOpenWhere] = useState<boolean>(false);
  const [fromVal, setFromVal] = useState<string>('From');
  const [whereVal, setWhereVal] = useState<string>('');
  const [fromCityValue, setfromCityValue] = useState<string>('');
  const [toCityValue, setToCityValue] = useState<string>('');
  const [isOpenDate, setIsOpenDate] = useState<boolean>(false);
  const h = useTranslations('Header');
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');
  const [dateVal, setDateVal] = useState<string>('');
  const debounceFromVal = useDebounce(fromVal, 300);
  const debounceWhereVal = useDebounce(whereVal, 300);
  const searchParams = useSearchParams();
  const fromParams = searchParams?.get('fn') || '';
  const toParams = searchParams?.get('tn') || '';
  const dateParams = searchParams?.get('db') || '';
  const seatsParams = searchParams?.get('seats') || '';
  const [cityModal, setCityModal] = useState<boolean>(false);
  const [destinationModal, setDestinationModal] = useState<boolean>(false);
  const [isOpenPassenger, setIsOpenPassenger] = useState<boolean>(false);
  const dateRef = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const [pasNum, setPasNum] = useState<number>(1);
  const [addColor, setAddColor] = useState<string>('#f6a643');
  const [minColor, setMinColor] = useState<string>('#6f8b90');
  const cityRef = useRef<HTMLInputElement>(null);

  const destinationRef = useRef<HTMLInputElement>(null);
  const { replace, refresh } = useRouter();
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
  const handleChangeValues = () => {
    if (fromVal && whereVal) {
      setFromVal(whereVal);
      setWhereVal(fromVal);
      setfromCityValue(toCityValue);

      setToCityValue(fromCityValue);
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
  const handleFromValue = (e: any) => {
    setCityModal(e.target.value.length > 0);
    setFromVal(e.target.value);
  };
  const handleWhereValue = (e: any) => {
    setDestinationModal(e.target.value.length > 0);
    setWhereVal(e.target.value);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.dropdown')) {
      setIsOpenPassenger(false);
    }
  };

  const handleSearchTakenValue = () => {
    if (fromVal && whereVal && dateVal && pasNum) {
      replace(
        `/${locale}/search/trips?fn=${fromVal}&from_cityId=${fromCityValue}&tn=${whereVal}&to_cityId=${toCityValue}&db=${dateVal}&seats=${pasNum}`,
      );
      refresh();
    }
  };
  const handleOpenFromModal = () => {
    setIsOpenFrom((current) => !current);
  };
  const handleOpenWhereModal = () => {
    setIsOpenWhere((current) => !current);
  };
  const formatDate = (dateString: string): string => {
    const date = parseLocalDate(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
    };
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  };
  const formattedDateVal = dateVal ? formatDate(dateVal) : '';

  // Copy the search URL into the form whenever it changes.
  const paramsKey = [fromParams, toParams, dateParams, seatsParams].join('|');
  const [syncedParams, setSyncedParams] = useState<string | null>(null);
  if (syncedParams !== paramsKey) {
    setSyncedParams(paramsKey);
    const complete = !!(fromParams && toParams && dateParams && seatsParams);
    setFromVal(complete ? fromParams : '');
    setWhereVal(complete ? toParams : '');
    setDateVal(complete ? dateParams : '');
    setPasNum(complete ? Number(seatsParams) : 1);
  }
  React.useEffect(() => {
    if (isOpenPassenger) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpenPassenger]);

  return (
    <Suspense fallback={<div>{ui('loading')}</div>}>
      <Container>
        <div
          className={clsx('flex flex-col w-full  xlg:hidden my-5 ', className)}
        >
          <div className="flex flex-col xlg:flex-row bg-white rounded-2xl w-full xlg:shadow-lg shadow-xl xlg:p-0 ">
            <div className="flex w-full items-center justify-between h-[56px] border-b-1 ">
              <Button
                title={fromVal || t('From')}
                className="w-full  !text-gray-400 rounded-none text-start !justify-start px-4"
                icon={
                  <Icon
                    type="circle-fill"
                    color="#000"
                    className="w-5 h-5 mr-2 shrink-0"
                  />
                }
                onClick={handleOpenFromModal}
              />
              <Button
                icon={<Icon type="change" className="" />}
                className=" xlg:border-r pr-2 rounded-none   !h-8"
                onClick={handleChangeValues}
              />
            </div>
            {isOpenFrom && (
              <div
                className={clsx(
                  'fixed w-screen top-0 left-0 z-10 h-screen xlg:w-[30%] bg-white rounded-tr-3xl rounded-tl-3xl',
                  isOpenFrom ? 'animate-slideUp' : 'animate-slideDown',
                )}
              >
                <div className="flex flex-col pt-3 gap-x-1 items-center w-full h-full px-3">
                  <div className="flex flex-col items-center w-full rounded-2xl">
                    <div className="w-full flex items-center justify-between px-2">
                      <p className="text-[18px]">{t('From')}</p>
                      <button
                        className="h-full flex self-end"
                        aria-label={t('From')}
                        onClick={handleOpenFromModal}
                      >
                        <Icon
                          type="close"
                          color="#000"
                          className="w-7 self-end h-full flex items-center"
                        />
                      </button>
                    </div>

                    <div className="flex items-center w-full border rounded-xl mt-5 px-3 gap-x-3">
                      <Icon type="circle-fill" color="#f6a643" />
                      <input
                        value={fromVal}
                        ref={cityRef}
                        placeholder={t('From')}
                        aria-label={t('From')}
                        className="px-1 py-3 placeholder:text-[#6f8b90] text-[--black-100] outline-none xlg:border-r w-full bg-transparent focus:rounded-xl pr-2"
                        onChange={(e) => handleFromValue(e)}
                      />
                    </div>
                  </div>
                  {cityModal && (
                    <FromSearchModal
                      toCityValue={toCityValue}
                      setCityValue={setfromCityValue}
                      params={debounceFromVal}
                      setValue={setFromVal}
                      setModalOpen={setIsOpenFrom}
                    />
                  )}
                </div>
              </div>
            )}

            <Button
              title={whereVal || t('Where')}
              className="w-full  !text-gray-400 h-[56px] border-[--gray-50] border-b-2 rounded-none text-start !justify-start px-4"
              icon={
                <Icon
                  type="circle-fill"
                  color="#000"
                  className="w-5 h-5 mr-2 shrink-0"
                />
              }
              onClick={handleOpenWhereModal}
            />
            {isOpenWhere && (
              <div
                className={clsx(
                  'fixed w-screen top-0 left-0 z-10 h-screen xlg:w-[30%] bg-white rounded-tr-3xl rounded-tl-3xl',
                  isOpenWhere ? 'animate-slideUp' : 'animate-slideDown',
                )}
              >
                <div className="flex flex-col pt-3 gap-x-1 items-center w-full h-full px-3">
                  <div className="flex flex-col items-center w-full rounded-2xl">
                    <div className="w-full flex items-center justify-between px-2">
                      <p className="text-[18px]">{t('Where')}</p>
                      <button
                        className="h-full flex self-end"
                        aria-label={t('Where')}
                        onClick={handleOpenWhereModal}
                      >
                        <Icon
                          type="close"
                          color="#000"
                          className="w-7 self-end h-full flex items-center"
                        />
                      </button>
                    </div>
                    <div className="flex items-center w-full border rounded-xl mt-5 px-3 gap-x-3">
                      <Icon type="circle-fill" color="#f6a643" />
                      <input
                        value={whereVal}
                        ref={destinationRef}
                        placeholder={t('Where')}
                        aria-label={t('Where')}
                        className="px-1 py-3 placeholder:!text-gray-400 !text-gray-400 outline-none w-full bg-transparent focus:rounded-xl pr-2"
                        onChange={(e) => handleWhereValue(e)}
                      />
                    </div>
                  </div>
                  {destinationModal && (
                    <ToSearchModal
                      fromCityValue={fromCityValue}
                      setCityValue={setToCityValue}
                      params={debounceWhereVal}
                      setValue={setWhereVal}
                      setModalOpen={setIsOpenWhere}
                    />
                  )}
                </div>
              </div>
            )}
            <div
              className="flex gap-x-3 items-center hover:bg-gray-200 cursor-pointer px-4 xlg:px-2 w-full xlg:w-[25%] focus-within:bg-gray-200 border-b border-gray-50 xl:border-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto xl:rounded-xl"
              onClick={() => setIsOpenDate((current) => !current)}
            >
              <Icon type="search-calendar" color="#000" className="w-5 h-5" />
              <div className="!text-gray-400 font-medium text-[16px]">
                {formattedDateVal || t('Today')}
              </div>
            </div>
            {isOpenDate && (
              <div ref={dateRef}>
                <MobDateInput
                  setIsOpen={setIsOpenDate}
                  onDateSelect={(date) =>
                    setDateVal(date ? toLocalDateString(date) : '')
                  }
                />
              </div>
            )}
            <div
              className="flex gap-x-3 items-center px-4 xlg:px-2 w-full xlg:w-[20%] focus-within:bg-gray-200 border-b  xlg:border-b-none xlg:pb-0 transition-all duration-200 h-[56px] xlg:h-auto  xlg:mt-0 relative cursor-pointer"
              onClick={() => {
                setIsOpenPassenger(true);
              }}
            >
              <Icon type="user" color="#000" className="w-5 h-5" />
              <p className="!text-gray-400">
                {pasNum} {t('Passenger')}
              </p>
              {isOpenPassenger && (
                <>
                  <div className="dropdown absolute rounded-bl-2xl rounded-br-2xl top-0 left-0  p-4  bg-white  shadow-lg justify-between flex items-center w-full   ">
                    <p className="!text-gray-400 text-[14px] font-semibold">
                      {t('Passengers')}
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
                    className="xlg:hidden bg-[--orange-50] w-full bottom-[-70px] left-0 h-[52px] absolute items-center rounded-2xl    flex justify-center"
                    onClick={() => setIsOpenPassenger(false)}
                  >
                    <p className="text-[18px] text-white ">{t('Next')}</p>
                  </button>
                </>
              )}
            </div>
          </div>
          <Button
            title={h('Search')}
            onClick={handleSearchTakenValue}
            className="bg-[--black-100] w-full xlg:w-[20%] py-[16px] rounded-2xl border-none outline-none hover:brightness-50 transition-all duration-200 ease-in-out mt-5 cursor-pointer h-[48px]"
          />
        </div>
        <SearchHistory className="md:hidden " />
      </Container>
    </Suspense>
  );
};
