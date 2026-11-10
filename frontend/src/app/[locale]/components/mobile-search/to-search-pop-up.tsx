import { Icon } from '@/app/[locale]/components/icon';
import { ICity } from '@/services/cities/interfaces';
import useCitiesStore from '@/shared/store/cities/cititesStore';
import { useLocale, useTranslations } from 'next-intl';
import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface P {
  params: string;
  setValue: (val: string) => void;
  setCityValue: (val: string) => void;
  setModalOpen: (val: boolean) => void;
  fromCityValue?: string;
}

export const ToSearchModal = ({
  params,
  setValue,
  setModalOpen,
  setCityValue,
  fromCityValue,
}: P) => {
  const ui = useTranslations('UI');
  const [cities, setCities] = useState<ICity[]>([]);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const [notFound, setNotFound] = useState<boolean>(false);
  const locale = useLocale();

  React.useEffect(() => {
    searchCities(params, locale).then((city) => setCities(city));
    if (cities.length === 0) {
      setNotFound(true);
    } else {
      setNotFound(false);
    }
  }, [params, cities.length, searchCities, locale]);

  const handleSaveChanges = (e: string, id: string) => {
    if (fromCityValue !== id) {
      setValue(e);
      setCityValue(id);
      setModalOpen(false);
    } else {
      toast.error('You can not select the same city');
    }
  };
  return (
    <div className="w-full h-full overflow-y-scroll  gap-y-1 bg-white transition-all duration-300 ">
      {notFound ? (
        <p className="px-4 py-3 text-[--gray-150]">{ui('noMatchingCities')}</p>
      ) : (
        <>
          {cities.map((city, idx) => {
            return (
              <div
                key={city.id}
                className="flex items-center mt-2 cursor-pointer hover:bg-[--gray-50] px-2 rounded-lg justify-between w-full  py-3 "
                onClick={() => handleSaveChanges(city.name, city.id.toString())}
              >
                <div className="flex flex-col gap-y-1 ">
                  <h4 className="text-[--black-100] font-medium">
                    {city.name}
                  </h4>
                  <span className="text-[--gray-150] text-[12px]">
                    {city.region.name}
                  </span>
                </div>
                <Icon
                  type="arrow-right"
                  className="!w-9! h-9"
                  color="#161616"
                />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
