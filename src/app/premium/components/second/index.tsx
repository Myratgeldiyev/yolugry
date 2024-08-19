import { Button } from "@/app/components/button";
import { SelectBank } from "../select-bank";

export const Secondpremium = () => {
  return (
    <div className="flex flex-col w-full mt-2">
      <h2 className="text-[26px]">Toleg etmek</h2>
      <p className="">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Tempora
        incidunt nobis nesciunt
      </p>
      <div className="flex flex-col w-full gap-2 mt-5">
        <div className="flex items-center w-full justify-between">
          <p className="font-bold text-[16px]">Type:</p>
          <span>Premium</span>
        </div>
        <div className="flex items-center w-full justify-between">
          <p className="font-bold text-[16px]">Starting</p>
          <span>12.02.2024</span>
        </div>
        <div className="flex items-center w-full justify-between">
          <p className="font-bold text-[16px]">Finishing</p>
          <span>15.02.2024</span>
        </div>
        <SelectBank />

        <div className="w-full mt-1 flex text-[18px] items-center justify-center">
          <p>
            <span className="text-[32px] font-bold">420 TMT /</span> month
          </p>
        </div>
      </div>
    </div>
  );
};
