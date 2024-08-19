"use client";
import React, { useState, useEffect } from "react";
import { PremiumHeader } from "./premium-header";
import { Secondpremium } from "./second";
import { Thirdpremium } from "./third";
import { Firstpremium } from "./first";
import { Button } from "@headlessui/react";
import { Success } from "./success";

export const Premium = () => {
  const [activeComponent, setActiveComponent] = useState<string>("first");
  const [open, setOpen] = React.useState<boolean>(true);
  useEffect(() => {
    const savedComponent = localStorage.getItem("activeComponent");
    if (savedComponent) {
      setActiveComponent(savedComponent);
    } else {
      setActiveComponent("first");
    }
  }, [activeComponent]);

  const setIsOpen = (componentName: string) => {
    setActiveComponent(componentName);
    localStorage.setItem("activeComponent", componentName);
  };

  return (
    <div className="w-full flex flex-col ">
      {open ? (
        <>
          <PremiumHeader setIsOpen={setIsOpen} />
          {activeComponent === "first" && <Firstpremium />}
          {activeComponent === "second" && <Secondpremium />}
          {activeComponent === "third" && <Thirdpremium />}{" "}
          <button className="rounded-lg w-full text-white mt-4 h-[58px] !bg-[--black-100]">
            Go to pay
          </button>
        </>
      ) : (
        <Success />
      )}
    </div>
  );
};
