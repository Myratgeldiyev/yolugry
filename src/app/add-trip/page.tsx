import { Container } from "@/shared/ui/container";
import Image from "next/image";
import { FillTripInfo } from "./components/fill-trip-info";

export default function AddTripPage() {
  return (
    <Container>
      <div className="flex  w-full lg:mt-15 min-h-screen justify-center">
        <div className="flex flex-col h-full lg:bg-white w-full lg:w-[50%] lg:mt-20  py-5 px-3 md:px-6">
          <FillTripInfo />
        </div>
      </div>
    </Container>
  );
}
