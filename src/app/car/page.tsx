import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { CarCreate } from "./components/car-create";

export default function CarPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:w-[45%]  max-h-[850px] lg:min-h-[300px] shadow-md flex flex-col bg-white rounded-3xl py-8 px-7">
          <CarCreate />
        </div>
      </div>
    </Container>
  );
}
