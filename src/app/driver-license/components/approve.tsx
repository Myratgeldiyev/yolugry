import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import Image from "next/image";
interface P {}
export const Approve = () => {
  return (
    <div className="flex flex-col w-full">
      {/* side by side */}
      <div className="flex items-center gap-3 mt-5 w-full">
        <div className="flex items-center  gap-2 ">
          <span className="bg-[--black-100]  rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center text-white">
            1
          </span>
          <p className="text-[18px] font-semibold flex  items-center">
            Learn
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#000" />
          </p>
        </div>
        <div className="flex items-center  gap-2 text-[#525866]">
          <span className="bg-white border border-[#525866] rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center ">
            2
          </span>
          <p className="text-[18px]  flex  items-center">
            Upload
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#525866" />
          </p>
        </div>
        <div className="flex items-center  gap-2 text-[#525866]">
          <span className="bg-white border border-[#525866] rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center ">
            3
          </span>
          <p className="text-[18px]  flex  items-center">Approve</p>
        </div>
      </div>
      {/* Content */}
      <div className="w-full flex flex-col gap-3 mt-8"></div>
    </div>
  );
};
