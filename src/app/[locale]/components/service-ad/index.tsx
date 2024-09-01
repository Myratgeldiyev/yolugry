import { Container } from "@/shared/ui/container";
import Image from "next/image";
import { Button } from "../button";

export const ServiceAd = () => {
  return (
    <Container>
      <div className="hidden md:flex w-full items-center mt-20 justify-between pt-10 mb-5  gap-x-12">
        <div className="w-[45%] h-[550px]">
          <Image
            src="/car.jfif"
            alt="foto"
            className="w-full h-full object-cover rounded-3xl"
            width={500}
            height={500}
          />
        </div>
        <div className="flex flex-col gap-y-5 w-[40%] ">
          <h1 className="text-[42px] font-semibold">Найди попутчиков</h1>
          <p className="text-[20px]">
            Выбирай попутчика или поездку из множества доступных вариантов.
            Рейтинги и отзывы помогут сделать правильный выбор.
          </p>
          <Button
            title="Search"
            className="bg-[--orange-50]  w-[150px]   text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl  md:rounded-2xl border-none outline-none hover:brightness-50 transition-all duration-200 ease-in-out cursor-pointer h-full md:!h-[55px]"
          />
        </div>
      </div>
      <div className="hidden md:flex flex-row-reverse w-full items-center mt-20 justify-between pt-10 mb-5  gap-x-12">
        <div className="w-[45%] h-[550px]">
          <Image
            src="/driver.jpg"
            alt="foto"
            className="w-full h-full rounded-3xl object-cover"
            width={500}
            height={500}
          />
        </div>
        <div className="flex flex-col gap-y-5 w-[40%] ">
          <h1 className="text-[42px] font-semibold">Объяви о поездке</h1>
          <p className="text-[20px]">
            Пассажиры могут создать заявку на поездку и получить предложения от
            водителей, а водители могут опубликовать поездку и дождаться отклика
            пассажиров.
          </p>
          <Button
            title="Create"
            className="bg-[--orange-50] w-[150px]   text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl  md:rounded-2xl border-none outline-none hover:brightness-50 transition-all duration-200 ease-in-out cursor-pointer h-full md:!h-[55px]"
          />
        </div>
      </div>
    </Container>
  );
};
