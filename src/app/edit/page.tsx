import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { EditUser } from "./components/edit-user";

export default function EditPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll max-h-[850px] lg:min-h-screen shadow-m flex flex-col bg-white rounded-3xl py-8 px-7">
          <EditUser />
        </div>
      </div>
    </Container>
  );
}
