import { Icon } from "@/app/components/icon";
import Image from "next/image";
import Link from "next/link";

export const ProfileHeader = () => {
  return (
    <Link
      href="/profile"
      className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-3"
    >
      <div className="flex items-center gap-3">
        <Image
          src={"/user-avatar.svg"}
          alt="user"
          width={80}
          height={80}
          className="w-[60px] h-[60px] rounded-full"
        />
        <p className="text-[22px] font-semibold">Yunus</p>
      </div>
      <Icon type="arrow-right" className="w-8 h-8" color="#000" />
    </Link>
  );
};
