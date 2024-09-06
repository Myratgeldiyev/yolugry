import { Container } from "@/shared/ui/container";
import Image from "next/image";
import { FillTripInfo } from "./components/fill-trip-info";
import { MobLayout } from "@/widgets/mobile-header";

export default function AddTripPage() {
  return (
    <Container>
      <div className="flex  w-full lg:mt-15 lg:pt-20 h-screen justify-center">
        <div className="flex flex-col h-full lg:bg-white w-full lg:w-[50%]  py-2 px-3 md:px-6">
          <FillTripInfo />
        </div>
      </div>
    </Container>
  );
}
