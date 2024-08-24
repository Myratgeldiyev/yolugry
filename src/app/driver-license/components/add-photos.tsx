import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import Image from "next/image";
interface P {
  setValue: (val: string) => void;
}
export const AddPhotos = ({ setValue }: P) => {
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
      <div className="w-full flex flex-col gap-3 mt-8">
        <div className="w-full px-12">
          <Image
            src="/driver-photo.svg"
            alt="driver"
            width={120}
            height={120}
            className="w-full"
          />
        </div>
        <div className="flex flex-col gap-1 mt-2">
          <h3 className="font-semibold text-[16px]">Verification is simple </h3>
          <p>1.Upload a photo of your driving license</p>
          <p>2.Upload your photo</p>
        </div>
        <Button
          title="Start"
          className="bg-[--black-100] !rounded-lg w-full h-[55px]"
          onClick={() => setValue("upload")}
        />
      </div>
    </div>
  );
};
