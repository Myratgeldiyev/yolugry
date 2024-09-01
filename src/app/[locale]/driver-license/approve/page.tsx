import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import Link from "next/link";
import { DriverLicense } from "../components/driver-license";
import { Icon } from "@/app/[locale]/components/icon";
import { Approve } from "../components/approve";

export default function ApproveLicensePage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full absolute justify-between top-0 bg-white left-0 p-3 flex items-center lg:hidden ">
          <Link href="/parameter" className=" ">
            <Icon
              type="narrow-right"
              color="#000"
              className="rotate-180 w-7 h-7"
            />
          </Link>
          <h3 className="font-semibold">Профиль</h3>
          <h3 className="text-white">Профиль</h3>
        </div>
        <div className="w-full mt-10 lg:mt-0 lg:w-[45%] flex flex-col ">
          <Approve />
        </div>
      </div>
    </Container>
  );
}
