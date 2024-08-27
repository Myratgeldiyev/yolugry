import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import React, { useRef } from "react";

interface P {
  setFilter: (val: string) => void;
}

export const Filter = ({ setFilter }: P) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [activeFilter, setActiveFilter] = React.useState<string>("driver");
  const modalRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = (e: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      setIsOpen(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      document.addEventListener("click", handleClickOutside);
    } else {
      document.removeEventListener("click", handleClickOutside);
    }
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isOpen]);

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
    setFilter(filter);
    setIsOpen(false);
  };

  return (
    <div
      ref={modalRef}
      className="w-full shadow-md rounded-xl flex flex-col text-[#525866] items-center relative"
    >
      <Button
        title="Filter"
        icon={<Icon type="filter" color="#525866" />}
        className="w-full !text-[#525866] !bg-white"
        onClick={() => setIsOpen((current) => !current)}
      />
      {isOpen && (
        <div className="flex absolute rounded-xl   top-[55px] left-0 flex-col w-full bg-white border shadow-md">
          <p
            className={`border-b pb-1  px-2 py-1 cursor-pointer ${
              activeFilter === "driver" ? "bg-gray-100 text-[--orange-50]" : ""
            }`}
            onClick={() => handleFilterClick("driver")}
          >
            Driver
          </p>
          <p
            className={`px-2 py-1 cursor-pointer ${
              activeFilter === "client" ? "bg-gray-100 text-[--orange-50]" : ""
            }`}
            onClick={() => handleFilterClick("client")}
          >
            Client
          </p>
        </div>
      )}
    </div>
  );
};
