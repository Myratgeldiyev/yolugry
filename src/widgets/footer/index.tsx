import { Icon } from "@/app/components/icon";
import { Container } from "@/shared/ui/container";
import Image from "next/image";
import Link from "next/link";

export const Footer = () => {
  return (
    <div className="w-full absolute justify-center  bottom-0 hidden lg:flex flex-col py-12 max-h-[55%]  lg:max-h-[55%] xl:min-h-[55%] bg-white ">
      <Container>
        <div className="flex items-start justify-between w-full h-full">
          <div className="flex text-black flex-col w-[30%] gap-5">
            <Image
              src="/yollogo.png"
              alt="logo"
              className="2xl:w-[180px] w-[150px] "
              width={180}
              height={180}
            />
            <p className="">Пассажирам</p>
            <p className="">Водителям</p>
            <p className="">Пользовательское соглашение</p>
            <Link href="terms-of-use" className="">
              Политика конфиденциальности
            </Link>
            <Link href="/feedback" className="">
              Обратная связь
            </Link>
          </div>
          <div className="flex text-black flex-col  w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold mb-2">
              Популярные маршруты
            </h1>
            <p className="">Ashgabat-Murgap</p>
            <p className="">Ashgabat-Murgap</p>
            <p className="">Ashgabat-Murgap</p>
            <p className="">Ashgabat-Murgap</p>
            <p className="">Ashgabat-Murgap</p>
          </div>
          <div className="flex  text-black flex-col w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold">
              Скачивай приложение
            </h1>
            <Image
              src="/rectab.png"
              alt="qr"
              width={120}
              height={120}
              className="w-[150px] xl:w-[180px] mt-4"
            />
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full items-center justify-center">
          <p className="text-center mt-10">
            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Totam
            aliquam vero corporis placeat, dolore alias quam excepturi eum
            exercitationem dicta nostrum vel, eligendi blanditiis provident
            sequi suscipit nobis. Minima, accusamus?
          </p>
          <span className="text-[18px] font-semibold  ">2024, Yolugry</span>
        </div>
      </Container>
    </div>
  );
};
