import {
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import { Button } from "../button";
import { Icon } from "../icon";
import { useRouter } from "next/navigation";
import React from "react";
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const LogOutPopup = ({ isOpen, setIsOpen }: P) => {
  const router = useRouter();
  const handleLogOut = () => {
    removeAccessToken();
    removeRefreshToken();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("information");

    router.refresh();
    router.replace("/");
  };
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        if (window.innerWidth > 800) {
          setIsOpen(false);
          router.push("/");
        }
      };

      handleResize();

      window.addEventListener("resize", handleResize);

      return () => window.removeEventListener("resize", handleResize);
    }
  }, [router, setIsOpen]);
  return (
    <section className="absolute transition-all duration-200 ease-in-out  bg-black/25 bg-opacity-25  inset-0 left-0  w-full z-30 items-center justify-center px-7 flex flex-col h-screen ">
      <div className="bg-white w-full max-w-[400px] p-4 gap-2 rounded-2xl items-center justify-center shadow-xl flex flex-col">
        <Icon type="warning-logout" />
        <h3 className="text-[20px] font-semibold text-center">
          Do you want to logout?
        </h3>
        <p className="text-[#868C98] text-center">
          Are you sure that you want to log out?
        </p>
        <div className="flex flex-col w-full gap-2 mt-6">
          <Button
            title="Log out"
            className="bg-[#E54545] w-full h-[55px] !rounded-lg !text-white"
            onClick={handleLogOut}
          />
          <Button
            title="Cancel"
            className="bg-white border !border-[--black-100] w-full h-[55px] !rounded-lg !text-[--black-100]"
            onClick={() => setIsOpen(false)}
          />
        </div>
      </div>
    </section>
  );
};
