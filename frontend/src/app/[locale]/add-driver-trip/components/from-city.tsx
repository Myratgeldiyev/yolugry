'use client';

import { Icon } from '@/app/[locale]/components/icon';
import { ICity } from '@/services/cities/interfaces';
import { useDebounce } from '@/shared/hooks/useDebounce';
import useCitiesStore from '@/shared/store/cities/cititesStore';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/button';
import { Spinner } from '../../components/spinner-loading';

interface P {
  setValue: (val: string) => void;
  toValue: string;
  setFromCityName: (val: string) => void;
}

export const FromCity = ({ setValue, toValue, setFromCityName }: P) => {
  const ui = useTranslations('UI');
  const t = useTranslations('IndexPage');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [cities, setCities] = React.useState<ICity[]>([]);
  const [cityVal, setCityVal] = React.useState<string>('');
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchLoading, setSearchLoading] = React.useState<boolean>(false);
  const [cityId, setCityId] = React.useState<string>('');
  const [searchedModels, setSearchedModels] = React.useState<ICity[]>([]);
  const debouncedValue = useDebounce(cityId, 500);
  const [changeIcon, setChangeIcon] = React.useState<boolean>(false);
  const getCities = useCitiesStore((state) => state.getCities);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const router = useRouter();
  const locale = useLocale();
  const l = useTranslations('CreateTrip');

  const handleChooseCity = (id: string, name: string) => {
    if (toValue !== id) {
      setCityVal(name);
      setValue(id);
      setIsOpen(false);
      setChangeIcon(true);
      setFromCityName(name);
    } else {
      toast.error(l("You can't select the same cities"));
    }
  };

  // for select city
  const handleFromValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length > 0) {
      setLoading(true);
    } else {
      setLoading(false);
    }
    setIsOpen(value.length > 0);
    setCityVal(value);
    setCityId(value);
  };

  // for clear value
  const handleClearValue = () => {
    setChangeIcon(false);
    setCityVal('');
    setCityId('');
  };
  React.useEffect(() => {
    try {
      getCities(locale).then((data) => {
        setCities(data);
        setLoading(false);
      });
    } catch (error) {
      console.log(error);
    }
  }, [getCities, locale]);

  React.useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        if (debouncedValue.length > 0) {
          setSearchLoading(true);
          setLoading(true);
          const data = await searchCities(debouncedValue, locale);
          setSearchedModels(data);
          setLoading(false);
          setSearchLoading(false);
        } else {
          setSearchedModels([]);
        }
      } catch (error) {
        setSearchLoading(false);

        console.error(error);
      }
    };

    fetchSearchResults();
  }, [debouncedValue, searchCities, locale]);
  return (
    <div className="w-full lg:w-[50%] flex flex-col gap-2 relative">
      <label className="text-[18px] text-[#0A0D14] font-medium ml-3">
        {t('From')}
      </label>

      <div className="flex w-full border-[#AAAAAA]  min-h-[55px] max-h-[55px] cursor-pointer gap-3 border rounded-xl px-3 py-2 items-center justify-between">
        <div className="flex w-full gap-1 rounded-2xl  items-center">
          {searchLoading ? (
            <Spinner className="w-[32px] h-[27px]" />
          ) : (
            <Icon
              type="new-search"
              color="#525866"
              className="w-[32px] h-[27px]"
            />
          )}
          <input
            value={cityVal}
            type="text"
            className="w-full outline-hidden bg-transparent text-[16px]"
            placeholder={l('Select a place')}
            aria-label={l('Select a place')}
            onChange={handleFromValue}
          />
        </div>
        {!changeIcon ? (
          <Icon type="arrow-right" className="w-9 h-9" color="#868C98" />
        ) : (
          <Button
            onClick={handleClearValue}
            className="px-0! w-6 h-6!"
            icon={<Icon type="close" color="#868C98" className="w-6 h-6" />}
          />
        )}
      </div>
      {isOpen && (
        <div className="absolute py-2 px-2 z-10 overflow-y-scroll max-h-[200px] top-[105px] left-0 w-full bg-white rounded-xl border shadow-lg">
          <p className="text-[#868C98] text-[12px] ml-3 uppercase">
            {ui('from')}
          </p>
          {debouncedValue.length === 0 ? (
            cities.map((city) => (
              <div
                className="w-full cursor-pointer hover:bg-(--gray-50) py-2 px-2 items-center rounded-xl flex justify-between"
                key={city.name}
                onClick={() => handleChooseCity(city.id.toString(), city.name)}
              >
                <p className="text-[18px]">{city.name}</p>
              </div>
            ))
          ) : searchedModels.length > 0 ? (
            searchedModels.map((city) => (
              <div
                className="w-full cursor-pointer hover:bg-(--gray-50) py-2 px-2 items-center rounded-xl flex justify-between"
                key={city.name}
                onClick={() => handleChooseCity(city.id.toString(), city.name)}
              >
                <p className="text-[18px]">{city.name}</p>
              </div>
            ))
          ) : (
            <div className="w-full py-1  items-start flex justify-start">
              <p className=" text-gray-500">{ui('cityNotFound')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
