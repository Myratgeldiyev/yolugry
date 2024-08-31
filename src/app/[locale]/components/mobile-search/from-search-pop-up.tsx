import { Icon } from "@/app/[locale]/components/icon";
import { ICity } from "@/services/cities/interfaces";
import useCitiesStore from "@/shared/store/cities/cititesStore";
import React, { useState } from "react";

interface P {
  params: string;
  setValue: (val: string) => void;
  setCityValue: (val: string) => void;
  setModalOpen: (val: boolean) => void;
}

export const FromSearchModal = ({
  params,
  setValue,
  setModalOpen,
  setCityValue,
}: P) => {
  const [cities, setCities] = useState<ICity[]>([]);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const [notFound, setNotFound] = useState<boolean>(false);

  React.useEffect(() => {
    searchCities(params).then((city) => setCities(city));
    if (cities.length === 0) {
      setNotFound(true);
    } else {
      setNotFound(false);
    }
  }, [params, cities.length, searchCities]);

  const handleSaveChanges = (e: string, id: string) => {
    setValue(e);
    setCityValue(id);
    setModalOpen(false);
  };
  return (
    <div className="w-full h-full overflow-y-scroll  gap-y-1 bg-white transition-all duration-300 ">
      {notFound ? (
        <p className="px-4 py-3 text-[--green-200]">Your trip is not founded</p>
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
                  <h4 className="text-[--green-200] font-medium">
                    {city.name}
                  </h4>
                  <span className="text-[--green-100] text-[12px]">
                    {city.region.name}
                  </span>
                </div>
                <Icon
                  type="arrow-right"
                  className="!w-9! h-9"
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
