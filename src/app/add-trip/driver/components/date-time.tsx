"use client";

import { DateInput } from "@/app/components/date-input";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import React, { useRef } from "react";

interface P {
  setValue: (val: string) => void;
}
export const DateTime = ({ setValue }: P) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [dateVal, setDateVal] = React.useState<string>("");
  React.useEffect(() => {
    setValue(dateVal);
  }, [dateVal, setValue]);
  const dateRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full flex flex-col gap-2  relative">
      <label className="text-[18px] font-medium ml-3">Дата поездки</label>
      <div className="flex  w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-2xl px-3  items-center">
        <div className="flex gap-3 items-center w-full">
          <button className="py-4">
            <Icon type="calendar" color="#000" className="w-5 h-5" />
          </button>
          <button
            className="w-full py-4 text-start h-full"
            onClick={() => setIsOpen((current) => !current)}
          >
            {dateVal}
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
        <div ref={dateRef} className="w-full ">
          <DateInput
            className="left-0 shadow-lg mt-6 !border w-full max-w-[355px] md:w-[60%] z-50"
            setIsOpen={setIsOpen}
            onDateSelect={(date) =>
              setDateVal(date ? date.toISOString().split("T")[0] : "")
            }
          />
        </div>
      )}
    </div>
  );
};
