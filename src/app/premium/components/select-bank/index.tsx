"use client";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import React from "react";

export const SelectBank = () => {
  const [value, setValue] = React.useState<string>("");
  const [isOpenModal, setIsOpenModal] = React.useState<boolean>(false);
  return (
    <div className="flex flex-col relative w-full gap-3">
      <h3 className="">
        Select a bank <span className="text-[--brand-100]">*</span>
      </h3>
      <div
        className={clsx(
          "flex w-full cursor-pointer items-center border rounded-xl  border-[#e3e3e3] p-2 justify-between transition-all duration-200",
          { "border-[#000]": isOpenModal }
        )}
        onClick={() => setIsOpenModal((current) => !current)}
      >
        <p className="text-[#BBBBBB] text-[12px]">
          {value.length > 0 ? (
            <span className="text-[#000] text-[14px]">{value}</span>
          ) : (
            "Select a bank"
          )}
        </p>
        <Icon
          type="arrow-down"
          className={clsx("w-7 h-7 transition-all duration-200", {
            "translate-x rotate-180": isOpenModal,
          })}
          color={isOpenModal ? "#000" : "#BBBBBB"}
        />
      </div>
      {isOpenModal && (
        <div className="w-full absolute top-[90px] gap-3  border z-10 flex flex-col bg-white shadow-lg rounded-xl p-4">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => [setValue("Halk bank"), setIsOpenModal(false)]}
          >
            <Icon type="halkbank" />
            <p className="">Halk bank PTB</p>
          </div>
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => [setValue("Halk bank"), setIsOpenModal(false)]}
          >
            <Icon type="halkbank" />
            <p className="">Halk bank PTB</p>
          </div>
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => [setValue("Halk bank"), setIsOpenModal(false)]}
          >
            <Icon type="halkbank" />
            <p className="">Halk bank PTB</p>
          </div>
        </div>
      )}
    </div>
  );
};
