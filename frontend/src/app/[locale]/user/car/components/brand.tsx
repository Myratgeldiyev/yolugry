import { Icon } from '@/app/[locale]/components/icon';
import { ICarBrand } from '@/services/car/interfaces';
import { useDebounce } from '@/shared/hooks/useDebounce';
import useCarStore from '@/shared/store/car/carStore';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

interface P {
  setValue: (val: string) => void;
  value?: string;
}

export const Brand = ({ setValue, value }: P) => {
  const [openBrand, setOpenBrand] = React.useState<boolean>(false);
  const [carBrands, setCarBrands] = React.useState<ICarBrand[]>([]);
  const [brand, setBrand] = React.useState<string>(value ? value : '');
  const [searchedBrands, setSearchedBrands] = React.useState<ICarBrand[]>([]);
  const debouncedCarBrands = useDebounce(brand, 500);
  const getCarBrand = useCarStore((state) => state.getCarBrands);
  const searchCarBrand = useCarStore((state) => state.searchBrands);
  const t = useTranslations('CarCreate');
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.dropdown')) {
      setOpenBrand(false);
    }
  };

  React.useEffect(() => {
    if (openBrand) {
      document.addEventListener('click', handleClickOutside);
      document.body.classList.add('no-scroll');
    } else {
      document.removeEventListener('click', handleClickOutside);
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.body.classList.remove('no-scroll');
    };
  }, [openBrand]);
  const onChangeBrand = (e: string) => {
    setOpenBrand(true);
    setBrand(e);
  };
  const handleSelectBrand = (name: string, id: string) => {
    setBrand(name);
    setOpenBrand(false);
    sessionStorage.setItem('brand_id', id);
    setValue(id);
  };

  React.useEffect(() => {
    const fetchInitialCarBrands = async () => {
      try {
        const data = await getCarBrand();
        setCarBrands(data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchInitialCarBrands();
  }, [getCarBrand]);

  React.useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        if (debouncedCarBrands.length > 0) {
          const data = await searchCarBrand(debouncedCarBrands);
          setSearchedBrands(data);
        } else {
          setSearchedBrands([]);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchSearchResults();
  }, [debouncedCarBrands, searchCarBrand]);
  return (
    <div className="w-full flex flex-col gap-2 relative">
      <label className="font-semibold text-[16px] pl-3">{t('Brand')}</label>
      <div
        className={clsx(
          'rounded-xl flex items-center justify-between  w-full py-3 border-[#E2E4E9] px-3  font-semibold border',
          {
            'border-(--black-100)  outline-solid outline-[#E2E4E9]': openBrand,
          },
        )}
      >
        <input
          value={brand}
          onChange={(e) => onChangeBrand(e.target.value)}
          required
          type="text"
          placeholder={t('Brand')}
          className="outline-hidden  placeholder:text-[#E2E4E9] w-full  text-[18px] font-semibold"
        />
        <Icon
          type="arrow-right"
          color="#E2E4E9"
          className={clsx('w-7 h-7 transition-all duration-200 ', {
            'rotate-90': openBrand,
          })}
        />
      </div>
      {openBrand && (
        <div className="dropdown absolute rounded-xl border border-[#E2E4E9] bg-white top-[95px] left-0 z-10 flex flex-col w-[200px] px-3 py-2">
          <h1 className="ml-3 text-[#868C98]">{t('Brand')}</h1>
          {debouncedCarBrands.length === 0
            ? carBrands?.map((car) => (
                <div
                  className={clsx('mt-3')}
                  key={car.id}
                  onClick={() => handleSelectBrand(car.name, car.id.toString())}
                >
                  <div
                    className="flex gap-3 items-center  
          hover:bg-[#EFEEF3] transition-all ease-in-out duration-150 cursor-pointer p-2 rounded-lg"
                  >
                    <Image
                      src={car.icon}
                      className="w-6 h-6"
                      width={50}
                      height={50}
                      alt=""
                    />
                    <p className="text-[#525866] font-semibold">{car.name}</p>
                  </div>
                </div>
              ))
            : searchedBrands?.map((car) => (
                <div
                  className="mt-3"
                  key={car.id}
                  onClick={() => handleSelectBrand(car.name, car.id.toString())}
                >
                  <div
                    className="flex gap-3 items-center  
        hover:bg-[#EFEEF3] transition-all ease-in-out duration-150  cursor-pointer p-2 rounded-lg"
                  >
                    <Image
                      src={car.icon}
                      className="w-6 h-6"
                      width={50}
                      height={50}
                      alt=""
                    />

                    <p className="text-[#525866] font-semibold">{car.name}</p>
                  </div>
                </div>
              ))}
        </div>
      )}
    </div>
  );
};
