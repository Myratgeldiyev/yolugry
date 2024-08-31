"use client";

import { DateInput } from "@/app/[locale]/components/date-input";
import { Icon } from "@/app/[locale]/components/icon";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";

interface P {
  setValue: (val: string) => void;
}
export const StartTime = ({ setValue }: P) => {
  const hours = Array.from({ length: 24 }, (_, index) => `${index}:00`);
  const [startValue, setStartValue] = React.useState<string>("00:00");
  const t = useTranslations("IndexPage");

  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const handleChangeValue = (e: string) => {
    setStartValue(e);
    setValue(e);
    setIsOpen(false);
  };
  return (
    <div className="w-full flex flex-col gap-2  relative">
      <label className="text-[18px] font-medium ml-3">
        {t("DepartureTime")}
      </label>
      <div className="flex  w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-2xl px-3  items-center">
        <div
          className="flex gap-3 items-center w-full"
          onClick={() => setIsOpen((current) => !current)}
        >
          <button className="py-4">
            <Icon type="time" color="#000" className="w-6 h-6" />
          </button>
          <button className="w-full py-4 text-start h-full">
            {startValue}
          </button>
        </div>
        <div className="">
          <Icon
            type="arrow-down"
            color="#000"
            className={clsx("transition-all w-7 h-7 duration-200 ", {
              "rotate-180 ": isOpen,
            })}
          />
        </div>
      </div>
      {isOpen && (
        <div className="w-[30%] z-30 max-h-[200px] overflow-y-scroll absolute top-[100px] shadow-lg border left-0 bg-white rounded-xl min-h-20">
          {hours.map((hour, idx) => {
            return (
              <p
                className="px-2 py-1 cursor-pointer w-full  text-[18px] font-medium border-b"
                onClick={() => handleChangeValue(hour)}
                key={idx}
              >
                {hour}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};
