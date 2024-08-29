import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import React, { useRef } from "react";

interface P {
  setFilter: (val: string) => void;
}

export const Filter = ({ setFilter }: P) => {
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
      className="w-full  rounded-xl flex flex-col text-[#525866] items-center relative"
    >
      <div
        className={clsx(
          "w-full h-8 flex items-center cursor-pointer p-1 bg-[#c0c0c0] transition-all duration-200 relative rounded-3xl",
          { "!bg-[--orange-50]": isOpen }
        )}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span
          className={clsx(
            "w-6 h-6 bg-white rounded-full left-1 transtion-all duration-200  absolute",
            { "left-[30px]": isOpen }
          )}
        ></span>
      </div>
    </div>
  );
};
