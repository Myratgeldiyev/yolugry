import { Icon } from "@/app/[locale]/components/icon";
import { ICity } from "@/services/cities/interfaces";
import useCitiesStore from "@/shared/store/cities/cititesStore";
import clsx from "clsx";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import useClickOutside from "@/shared/hooks/useClickOutside";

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
  const [cities, setCities] = useState<ICity[]>([]);
  const searchCities = useCitiesStore((state) => state.searchCities);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [show, setShow] = useState<boolean>(false);
  const locale = useLocale();

  useEffect(() => {
    searchCities(params, locale).then((city) => setCities(city));
    if (cities.length === 0) {
      setNotFound(true);
    } else {
      setNotFound(false);
      setIsloading(false);
    }
  }, [params, cities.length, searchCities, setIsloading, locale]);

  useEffect(() => {
    // Trigger the slide-in effect when the modal opens
    setShow(true);
  }, []);

  const handleSaveChanges = (e: string, id: string) => {
    if (toCityValue !== id) {
      setValue(e);
      setCityValue(id);
      setShow(false); // Start the slide-out animation
      setTimeout(() => {
        setModalOpen(false); // Close the modal after animation ends
      }, 300); // Match the duration of the slide-out animation
      console.log(e, id);
    } else {
      toast.error("You cannot select the same city");
    }
  };

  const root = useRef(null);

  useClickOutside(root, () => {
    setModalOpen(false);
  });

  return (
    <div
      ref={root}
      className={clsx(
        "w-[350px] top-[50px] absolute max-h-[300px] overflow-y-scroll rounded-xl shadow-lg p-1 gap-y-1 bg-white border z-50 transition-all duration-300",
        show ? "animate-slide-in" : "animate-slide-out",
        className,
      )}
    >
      {notFound ? (
        <p className="px-4 py-3 text-[--green-200]">Your trip is not found</p>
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
