"use client";

import { Icon } from "@/app/[locale]/components/icon";
import { ICity } from "@/services/cities/interfaces";
import { useDebounce } from "@/shared/hooks/useDebounce";
import useCitiesStore from "@/shared/store/cities/cititesStore";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React from "react";

interface P {
  setValue: (val: string) => void;
}

export const FromCity = ({ setValue }: P) => {
  const t = useTranslations("IndexPage");
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [cities, setCities] = React.useState<ICity[]>([]);
  const [cityVal, setCityVal] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(true);
  const [cityId, setCityId] = React.useState<string>("");
  const [searchedModels, setSearchedModels] = React.useState<ICity[]>([]);
  const debouncedValue = useDebounce(cityId, 500);
  const getCities = useCitiesStore((state) => state.getCities);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const router = useRouter();

  const handleChooseCity = (id: string, name: string) => {
    setCityVal(name);
    setValue(id);
    setIsOpen(false);
  };
  const handleFromValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > 0) {
      setLoading(true);
    } else setLoading(false);
    setIsOpen(e.target.value.length > 0);
    setCityVal(e.target.value);
  };

  React.useEffect(() => {
    try {
      getCities().then((data) => setCities(data));
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  }, [getCities]);

  React.useEffect(() => {
    const fetchSearchResults = async () => {
      try {
        if (debouncedValue.length > 0) {
          setLoading(true);
          const data = await searchCities(debouncedValue);
          setSearchedModels(data);
          setLoading(false);
        } else {
          setSearchedModels([]);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchSearchResults();
  }, [debouncedValue, searchCities]);
  return (
    <div className="w-full flex flex-col gap-2 relative">
      <label className="text-[18px] font-medium ml-3">{t("From")}</label>
      <div className="flex w-full border-[#AAAAAA] cursor-pointer gap-3 border rounded-2xl px-3 py-4 items-center">
        <Icon type="circle-fill" color="#000" className="w-5 h-5" />
        <input
          value={cityVal}
          type="text"
          className="w-full outline-none bg-transparent text-[16px]"
          placeholder=""
          onChange={handleFromValue}
        />
      </div>
      {isOpen && (
        <div className="absolute py-2 z-10 overflow-y-scroll max-h-[200px] min-h-[60px] top-[105px] left-0 w-[350px] bg-white rounded-xl border shadow-lg">
          {debouncedValue.length === 0
            ? cities.map((city) => {
                return (
                  <div
                    className="w-full cursor-pointer hover:bg-[--gray-50] py-3 px-2 
                     items-center border-b pb-3 flex justify-between"
                    key={city.name}
                    onClick={() =>
                      handleChooseCity(city.id.toString(), city.name)
                    }
                  >
                    <p className="text-[18px]">{city.name}</p>
                    <Icon type="arrow-right" className="w-8 h-8" />
                  </div>
                );
              })
            : searchedModels.map((city) => {
                return (
                  <div
                    className="w-full cursor-pointer hover:bg-[--gray-50] py-3 px-2 
                     items-center border-b pb-3 flex justify-between"
                    key={city.name}
                    onClick={() =>
                      handleChooseCity(city.id.toString(), city.name)
                    }
                  >
                    <p className="text-[18px]">{city.name}</p>
                    <Icon type="arrow-right" className="w-8 h-8" />
                  </div>
                );
              })}
        </div>
      )}
    </div>
  );
};
