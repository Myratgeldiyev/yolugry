import { useTranslations } from 'next-intl';
import { Icon } from '@/app/[locale]/components/icon';
import { ICarBrand } from '@/services/car/interfaces';
import { IUserCarResponse } from '@/services/user/interfaces';
import { useDebounce } from '@/shared/hooks/useDebounce';
import useCarStore from '@/shared/store/car/carStore';
import useUserStore from '@/shared/store/user/userStore';
import clsx from 'clsx';
import React from 'react';

interface P {
  setValue: (val: string) => void;
  name: string | undefined;
}

export const Brand = ({ setValue, name }: P) => {
  const ui = useTranslations('UI');
  const [car, setCar] = React.useState<IUserCarResponse>();

  const [openBrand, setOpenBrand] = React.useState<boolean>(false);
  const [carBrands, setCarBrands] = React.useState<ICarBrand[]>([]);
  const [brand, setBrand] = React.useState<string>('');
  const [searchedBrands, setSearchedBrands] = React.useState<ICarBrand[]>([]);
  const debouncedCarBrands = useDebounce(brand, 500);
  const getCarBrand = useCarStore((state) => state.getCarBrands);
  const searchCarBrand = useCarStore((state) => state.searchBrands);
  const getUserCar = useUserStore((state) => state.getUserCars);

  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.dropdown')) {
      setOpenBrand(false);
    }
  };
  React.useEffect(() => {
    getUserCar().then((car) => setCar(car));
  }, [getUserCar]);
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
      <label className="font-semibold text-[16px] pl-3">
        {ui('brand')}
        <span className="text-red-500">*</span>
      </label>
      <input
        value={brand}
        placeholder={name}
        aria-label={name}
        onChange={(e) => onChangeBrand(e.target.value)}
        required
        type="text"
        className="rounded-2xl outline-hidden focus:border-(--brand-100) placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
      />
      {openBrand && (
        <div className="dropdown absolute rounded-lg shadow-md border bg-white top-[85px] left-0 z-10 flex flex-col w-[200px]">
          {debouncedCarBrands.length === 0
            ? carBrands?.map((car) => (
                <div
                  className={clsx('border-b pb-2 mt-3')}
                  key={car.id}
                  onClick={() => handleSelectBrand(car.name, car.id.toString())}
                >
                  <div
                    className="flex justify-between items-center  
          hover:bg-(--gray-50)  px-4 cursor-pointer"
                  >
                    <p className="text-(--green-200) font-semibold">
                      {car.name}
                    </p>
                    <Icon type="arrow-right" className="w-9 h-9" />
                  </div>
                </div>
              ))
            : searchedBrands?.map((car) => (
                <div
                  className="border-b pb-2 mt-3"
                  key={car.id}
                  onClick={() => handleSelectBrand(car.name, car.id.toString())}
                >
                  <div
                    className="flex justify-between items-center  
        hover:bg-(--gray-50) py- px-4 cursor-pointer"
                  >
                    <p className="text-(--green-200) font-semibold">
                      {car.name}
                    </p>
                    <Icon type="arrow-right" className="w-9 h-9" />
                  </div>
                </div>
              ))}
        </div>
      )}
    </div>
  );
};
