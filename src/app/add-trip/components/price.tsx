"use client";

import { DateInput } from "@/app/components/date-input";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import React, { useRef } from "react";

interface P {
  setValue: (val: string) => void;
}
export const Price = ({ setValue }: P) => {
  const hours = Array.from({ length: 8 }, (_, index) => `${index}`);
  const [pasNum, setPasNum] = React.useState<number>(50);

  const [addColor, setAddColor] = React.useState<string>("#01aff5");
  const [minColor, setMinColor] = React.useState<string>("#6f8b90");
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const handleChangeValue = (e: string) => {
    setIsOpen(false);
  };

  const handleAddPasNum = () => {
    if (pasNum < 200) {
      setPasNum(pasNum + 50);
      setMinColor("#01aff5");
      if (pasNum + 50 === 200) {
        setAddColor("#6f8b90");
      } else {
        setAddColor("#01aff5");
      }
    }
  };

  const handleRemovePasNum = () => {
    if (pasNum > 1) {
      setPasNum(pasNum - 50);
      if (pasNum - 50 === 50) {
        setMinColor("#6f8b90");
      } else if (pasNum < 50) {
        setMinColor("#6f8b90");
      } else {
        setMinColor("#01aff5");
        setAddColor("#01aff5");
      }
    }
  };
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest(".passenger")) {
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
  React.useEffect(() => {
    setValue(pasNum.toString());
  }, [pasNum, setValue]);
  return (
    <div className="w-full flex flex-col gap-2 mt-3">
      <h1 className="text-[22px] font-semibold">Расходы</h1>
      <div className="w-full  left-0 bg-transparent rounded-xl">
        <div className="p-4 xlg:rounded-lg bg-transparent w-full justify-between flex flex-col items-center w-full xlg:h-auto">
          <div className="flex gap-x-5 items-center">
            <div onClick={handleRemovePasNum} className="">
              <Icon
                type="min circle"
                color={minColor}
                className="cursor-pointer w-12 h-12"
              />
            </div>
            <p className="text-[22px] w-[80px] flex items-center justify-center">
              {pasNum}
            </p>
            <div onClick={handleAddPasNum} className="">
              <Icon
                type="add circle"
                color={addColor}
                className="cursor-pointer w-12 h-12"
              />
            </div>
          </div>
        </div>
        <button
          className="xlg:hidden bg-[--brand-100] w-full bottom-[-40px] left-0 h-[40px] absolute items-center rounded-br-2xl rounded-bl-2xl pt-3 flex justify-center"
          onClick={() => setIsOpen(false)}
        >
          <p className="text-[22px] text-white">Next</p>
        </button>
      </div>
    </div>
  );
};
