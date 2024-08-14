import { Icon } from "@/app/components/icon";
import Link from "next/link";

export const EditAgain = () => {
  return (
    <div className="flex flex-col gap-2 bg-white rounded-xl p-2">
      <h1 className="text-[22px] font-semibold px-5">Профиль</h1>
      <Link
        href="/edit"
        className="w-full flex items-center justify-between bg-white rounded-xl px-5 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[18px] ">Редактировать профиль</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
      <Link
        href="/car"
        className="w-full flex items-center justify-between bg-white rounded-xl px-5 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[18px] ">Автомобиль</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
    </div>
  );
};
