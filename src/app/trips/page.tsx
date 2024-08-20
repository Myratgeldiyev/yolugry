import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { Trips } from "./components/trips";

export default function TripsPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  lg:pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll max-h-[850px] lg:max-h-auto lg:min-h-screen md:shadow-md flex flex-col md:bg-white rounded-3xl py-8 px-3 md:px-7">
          <Trips />
        </div>
      </div>
    </Container>
  );
}
