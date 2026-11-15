import { useTranslations } from 'next-intl';
import { Icon } from '@/app/[locale]/components/icon';
import { ICarBrand, ICarModel } from '@/services/car/interfaces';
import { useDebounce } from '@/shared/hooks/useDebounce';
import useCarStore from '@/shared/store/car/carStore';
import clsx from 'clsx';
import React from 'react';
interface P {
  setValue: (val: string) => void;
  name: string | undefined;
}
export const Model = ({ setValue, name }: P) => {
  const ui = useTranslations('UI');
  const [openBrand, setOpenBrand] = React.useState<boolean>(false);
  const [carModels, setCarModels] = React.useState<ICarModel[]>([]);
  const [models, setModels] = React.useState<string>('');
  const [searchedModels, setSearchedModels] = React.useState<ICarModel[]>([]);
  const debouncedValue = useDebounce(models, 500);
  const getCarModel = useCarStore((state) => state.getCarModels);
  const searchCarModel = useCarStore((state) => state.searchModels);
  const id = sessionStorage.getItem('brand_id') || '';
  const onChangeModel = (e: string) => {
    setOpenBrand(true);
    setModels(e);
  };
  const handleSelectModel = (name: string, id: string) => {
    setModels(name);
    setOpenBrand(false);
    setValue(id);
  };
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

  React.useEffect(() => {
    const fetchInitialCarBrands = async () => {
      try {
        const data = await getCarModel(id);
        setCarModels(data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchInitialCarBrands();
  }, [getCarModel, id]);

  React.useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        if (debouncedValue.length > 0) {
          const data = await searchCarModel(id, debouncedValue);
          setSearchedModels(data);
        } else {
          setSearchedModels([]);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchSearchResults();
  }, [debouncedValue, searchCarModel, id]);
  return (
    <div className="w-full flex flex-col gap-2 relative">
      <label className="font-semibold text-[16px] pl-3">
        {ui('model')}
        <span className="text-red-500">*</span>
      </label>
      <input
        value={models}
        onChange={(e) => onChangeModel(e.target.value)}
        required
        placeholder={name}
        type="text"
        className="rounded-2xl outline-hidden focus:border-(--brand-100) placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
      />
      {openBrand && (
        <div className="dropdown absolute rounded-lg shadow-md border bg-white top-[85px] left-0 z-10 flex flex-col w-[200px]">
          {debouncedValue.length === 0
            ? carModels?.map((car) => (
                <div
                  className={clsx('border-b pb-2 mt-3')}
                  key={car.id}
                  onClick={() => handleSelectModel(car.name, car.id.toString())}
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
            : searchedModels?.map((car) => (
                <div
                  className="border-b pb-2 mt-3"
                  key={car.id}
                  onClick={() => handleSelectModel(car.name, car.id.toString())}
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
