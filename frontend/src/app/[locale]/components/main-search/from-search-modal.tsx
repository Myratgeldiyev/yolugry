import { Icon } from '@/app/[locale]/components/icon';
import { ICity } from '@/services/cities/interfaces';
import useCitiesStore from '@/shared/store/cities/cititesStore';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface P {
  params: string;
  setValue: (val: string) => void;
  setCityValue: (val: string) => void;
  setModalOpen: (val: boolean) => void;
  isLoading: boolean;
  setIsloading: (isloading: boolean) => void;
  className?: string;
  toCityValue?: string;
}

export const FromSearchModal = ({
  params,
  setValue,
  setModalOpen,
  setCityValue,
  isLoading,
  setIsloading,
  className,
  toCityValue,
}: P) => {
  const ui = useTranslations('UI');
  const [cities, setCities] = useState<ICity[]>([]);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [show, setShow] = useState<boolean>(false);
  const locale = useLocale();

  useEffect(() => {
    searchCities(params, locale).then((city) => {
      setCities(city);
      setNotFound(city.length === 0);
      setIsloading(false);
    });
  }, [params, searchCities, setIsloading, locale]);

  useEffect(() => {
    // Next frame, so the enter transition runs.
    const frame = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleSaveChanges = (e: string, id: string) => {
    if (toCityValue !== id) {
      setValue(e);
      setCityValue(id);
      setShow(false);
      setTimeout(() => {
        setModalOpen(false);
      }, 300);
      console.log(e, id);
    } else {
      toast.error('You cannot select the same city');
    }
  };

  return (
    <div
      className={clsx(
        'w-[350px] top-[50px] absolute max-h-[300px] overflow-y-scroll rounded-xl shadow-lg p-1 gap-y-1 bg-white border z-50 transition-all duration-300',
        show ? 'animate-slide-in' : 'animate-slide-out',
        className,
      )}
    >
      {notFound ? (
        <p className="px-4 py-3 text-[--green-200]">{ui('noMatchingCities')}</p>
      ) : (
        <>
          {cities.map((city, idx) => {
            return (
              <div
                key={city.id}
                className="flex items-center cursor-pointer hover:bg-[--gray-50] rounded-lg justify-between w-full px-4 py-3 "
                onClick={() => handleSaveChanges(city.name, city.id.toString())}
              >
                <div className="flex flex-col gap-y-1 ">
                  <h4 className="text-[--green-200] font-medium">
                    {city.name}
                  </h4>
                  <span className="text-[--green-100] text-[12px]">
                    {city.region.name}
                  </span>
                </div>
                <Icon
                  type="arrow-right"
                  className="!w-9 !h-9"
                  color="#6f8b90"
                />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
