import { Container } from "@/shared/ui/container";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";

export default function Loading() {
  <div className="flex absolute bg-[#efeef3] z-20 items-center gap-3 w-screen pt-10 justify-between">
    <Container>
      <div className="flex flex-col min-h-screen justify-between w-full">
        <div className="flex flex-col w-full">
          <div className="flex w-full justify-between items-center">
            <div className="flex items-center gap-2">
              <BaseSkeleton className="w-[130px] h-[40px]" />
              <BaseSkeleton className="w-[130px] h-[40px]" />
              <BaseSkeleton className="w-[130px] h-[40px]" />
            </div>
            <div className="flex items-center gap-2">
              <BaseSkeleton className="w-[60px] h-[40px]" />
              <BaseSkeleton className="w-[60px] h-[40px]" />
              <BaseSkeleton className="w-[60px] h-[40px]" />
              <BaseSkeleton className="w-[130px] h-[40px]" />
            </div>
          </div>
          <div className="flex flex-col w-full mt-20 pt-20  items-center gap-5 ">
            <BaseSkeleton className="w-[50%] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-full h-[56px]" />
          </div>{" "}
        </div>
        <div className="flex items-start justify-between w-full h-full">
          <div className="flex text-black flex-col w-[30%] gap-5">
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-[150px] h-[30px]" />
            <BaseSkeleton className="w-[150px] h-[30px]" />
            <BaseSkeleton className="w-[150px] h-[30px]" />
            <BaseSkeleton className="w-[150px] h-[30px]" />
            <BaseSkeleton className="w-[150px] h-[30px]" />
          </div>
          <div className="flex text-black flex-col  w-[30%] gap-5">
            <BaseSkeleton className="w-[250px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
          </div>
          <div className="flex  text-black flex-col w-[30%] gap-5">
            <BaseSkeleton className="w-[250px] h-[30px]" />
            <BaseSkeleton className="w-[200px] h-[30px]" />
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full items-center justify-center">
          <BaseSkeleton className="w-[80%] h-[30px]" />

          <BaseSkeleton className="w-[150px] h-[30px]" />
        </div>
      </div>
    </Container>
  </div>;
}
