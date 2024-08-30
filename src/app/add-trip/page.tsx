import { Container } from "@/shared/ui/container";
import Image from "next/image";
import { ChooseRole } from "./components/choose-role";

export default function AddTripPage() {
  return (
    <Container>
      <div className="flex  w-full lg:mt-15 h-full justify-center">
        <div className="flex flex-col h-full w-full lg:w-[50%]   py-5 px-3 md:px-6">
          <ChooseRole />
        </div>
      </div>
    </Container>
  );
}
