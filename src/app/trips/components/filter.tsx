import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import React, { useRef } from "react";

interface P {
  setFilter: (val: string) => void;
  filter: string;
}

export const Filter = ({ setFilter, filter }: P) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const modalRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setFilter("client");
    } else {
      setFilter("driver");
    }
  }, [isOpen, setFilter]);
  return (
    <div
      ref={modalRef}
      className="w-full bg-[#F6F8FA] gap-1  p-1 h-[45px] rounded-xl flex text-[#525866] items-center relative"
    >
      <div
        className={clsx(
          "flex items-center text-center transition-all duration-200  justify-center rounded-lg cursor-pointer w-[100px] px-2 h-full",
          {
            "bg-[--black-100] text-white": filter === "driver",
          }
        )}
        onClick={() => setFilter("driver")}
      >
        Driver
      </div>
      <div
        className={clsx(
          "flex items-center text-center transition-all duration-200  justify-center rounded-lg cursor-pointer w-[100px] px-2 h-full",
          {
            "bg-[--black-100] text-white": filter === "client",
          }
        )}
        onClick={() => setFilter("client")}
      >
        Passenger
      </div>
    </div>
  );
};
