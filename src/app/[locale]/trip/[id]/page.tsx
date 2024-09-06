import { TripInfo } from "@/app/[locale]/components/trip-info";
import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";

export default function TripInfoPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <div className="w-[25%] hidden lg:flex"></div>
        <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll max-h-[850px] lg:max-h-[800px] shadow-md flex flex-col bg-white rounded-3xl py-8 px-7">
          <TripInfo />
        </div>
      </div>
    </Container>
  );
}
