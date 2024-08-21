import React, { useState } from "react";

interface P {
  setIsOpen: (componentName: string) => void;
}

export const PremiumHeader: React.FC<P> = ({ setIsOpen }) => {
  const [activeButton, setActiveButton] = useState<string>("first");

  const handleButtonClick = (button: string) => {
    setActiveButton(button);
    setIsOpen(button);
    localStorage.setItem("activeComponent", button);
  };

  return (
    <div className="w-full mt-3 flex justify-between gap-1 bg-[#EFEEF3] rounded-xl p-1">
      <button
        onClick={() => handleButtonClick("first")}
        className={`py-2 px-4 w-[33%] rounded-lg  ${
          activeButton === "first"
            ? "bg-[--black-100] text-white"
            : "bg-white text-black"
        }`}
      >
        1 month
      </button>
      <button
        onClick={() => handleButtonClick("second")}
        className={`py-2 px-4 w-[33%] rounded-lg  ${
          activeButton === "second"
            ? "bg-[--black-100] text-white"
            : "bg-white text-black"
        }`}
      >
        6 month
      </button>
      <button
        onClick={() => handleButtonClick("third")}
        className={`py-2 px-4 w-[33%] rounded-lg  ${
          activeButton === "third"
            ? "bg-[--black-100] text-white"
            : "bg-white text-black"
        }`}
      >
        1 year
      </button>
    </div>
  );
};
