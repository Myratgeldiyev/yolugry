"use client";
import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";
import { Icon } from "../components/icon";

interface P {
  children: ReactNode;
}
const SidebarLayout = ({ children }: P) => {
  const router = useRouter();

  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 ">
        <Sidebar />
        {/* <div className="w-full absolute justify-between top-0 bg-white left-0 p-3 flex items-center lg:hidden ">
          <div className=" " onClick={() => router.replace("parameter")}>
            <Icon
              type="narrow-right"
              color="#000"
              className="rotate-180 w-7 h-7"
            />
          </div>
          <h3 className="font-semibold ml-8">Профиль</h3>
          <h3 className="text-white">Профиль</h3>
        </div> */}
        <div className="w-full  lg:mt-0 lg:w-[45%] flex flex-col ">
          {children}
        </div>
      </div>
    </Container>
  );
};
export default SidebarLayout;
