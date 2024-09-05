import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";

interface P {
  setFilter: (val: string) => void;
  filter: string;
}

export const Filter = ({ setFilter, filter }: P) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("IndexPage");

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
        {t("Driver")}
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
        {t("Passenger")}
      </div>
    </div>
  );
};
