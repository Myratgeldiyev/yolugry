import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { EditUser } from "./components/edit-user";
import Link from "next/link";
import { Icon } from "../components/icon";

export default function EditPage() {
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
          <h3 className="ml-5 font-semibold">Профиль</h3>
          <h3 className="text-white">Профиль</h3>
        </div>
        <div className="w-full lg:mt-0 mt-10 lg:w-[45%]  flex flex-col ">
          <EditUser />
        </div>
      </div>
    </Container>
  );
}
