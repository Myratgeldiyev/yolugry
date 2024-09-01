import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { Trips } from "./components/trips";

export default function TripsPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  lg:pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll md:shadow-md flex flex-col md:bg-white rounded-3xl  md:py-8 px-1 md:px-7">
          <Trips />
        </div>
      </div>
    </Container>
  );
}
