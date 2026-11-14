import { Icon } from '@/app/[locale]/components/icon';
import { ICarModel } from '@/services/car/interfaces';
import { useDebounce } from '@/shared/hooks/useDebounce';
import useCarStore from '@/shared/store/car/carStore';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React from 'react';
interface P {
  setValue: (val: string) => void;
}
export const Model = ({ setValue }: P) => {
  const [openBrand, setOpenBrand] = React.useState<boolean>(false);
  const [carModels, setCarModels] = React.useState<ICarModel[]>([]);
  const [models, setModels] = React.useState<string>('');
  const [searchedModels, setSearchedModels] = React.useState<ICarModel[]>([]);
  const debouncedValue = useDebounce(models, 500);
  const getCarModel = useCarStore((state) => state.getCarModels);
  const searchCarModel = useCarStore((state) => state.searchModels);
  const id = sessionStorage.getItem('brand_id') || '';
  const t = useTranslations('CarCreate');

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
      <label className="font-semibold text-[16px] pl-3">{t('Model')}</label>
      <div
        className={clsx(
          'rounded-xl flex items-center justify-between  w-full py-3 border-[#E2E4E9] px-3  font-semibold border',
          {
            'border-(--black-100)  outline-solid outline-[#E2E4E9]': openBrand,
          },
        )}
      >
        <input
          value={models}
          onChange={(e) => onChangeModel(e.target.value)}
          required
          type="text"
          placeholder={t('Model')}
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
          <h1 className="ml-3 text-[#868C98]">{t('Model')}</h1>
          {debouncedValue.length === 0
            ? carModels?.map((car) => (
                <div
                  className={clsx('mt-3')}
                  key={car.id}
                  onClick={() => handleSelectModel(car.name, car.id.toString())}
                >
                  <div
                    className="flex gap-3 items-center  
          hover:bg-[#EFEEF3] transition-all ease-in-out duration-150 cursor-pointer p-2 rounded-lg"
                  >
                    <p className="text-[#525866] font-semibold">{car.name}</p>
                  </div>
                </div>
              ))
            : searchedModels?.map((car) => (
                <div
                  className="mt-3"
                  key={car.id}
                  onClick={() => handleSelectModel(car.name, car.id.toString())}
                >
                  <div
                    className="flex gap-3 items-center  
          hover:bg-[#EFEEF3] transition-all ease-in-out duration-150 cursor-pointer p-2 rounded-lg"
                  >
                    <p className="text-[#525866] font-semibold">{car.name}</p>
                  </div>
                </div>
              ))}
        </div>
      )}
    </div>
  );
};
