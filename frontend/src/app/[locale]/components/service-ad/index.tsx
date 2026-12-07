import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/container';
import Image from 'next/image';
import { Button } from '../button';

export const ServiceAd = () => {
  const ui = useTranslations('UI');
  return (
    <Container>
      <div className="hidden md:flex w-full items-center mt-20 justify-between pt-10 mb-5  gap-x-12">
        <div className="w-[45%] h-[550px]">
          <Image
            src="/car.jfif"
            alt=""
            className="w-full h-full object-cover rounded-3xl"
            width={500}
            height={500}
          />
        </div>
        <div className="flex flex-col gap-y-5 w-[40%] ">
          <h2 className="text-[42px] font-semibold">{ui('adFindTitle')}</h2>
          <p className="text-[20px]">{ui('adFindText')}</p>
          <Button
            title={ui('search')}
            className="bg-(--orange-50) text-ink! w-[150px]   text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl  md:rounded-2xl border-none outline-hidden hover:brightness-90 transition-all duration-200 ease-in-out cursor-pointer h-full md:h-[55px]!"
          />
        </div>
      </div>
      <div className="hidden md:flex flex-row-reverse w-full items-center mt-20 justify-between pt-10 mb-5  gap-x-12">
        <div className="w-[45%] h-[550px]">
          <Image
            src="/driver.jpg"
            alt=""
            className="w-full h-full rounded-3xl object-cover"
            width={500}
            height={500}
          />
        </div>
        <div className="flex flex-col gap-y-5 w-[40%] ">
          <h2 className="text-[42px] font-semibold">{ui('adPostTitle')}</h2>
          <p className="text-[20px]">{ui('adPostText')}</p>
          <Button
            title={ui('create')}
            className="bg-(--orange-50) text-ink! w-[150px]   text-[16px] font-medium rounded-none rounded-br-2xl rounded-bl-2xl  md:rounded-2xl border-none outline-hidden hover:brightness-90 transition-all duration-200 ease-in-out cursor-pointer h-full md:h-[55px]!"
          />
        </div>
      </div>
    </Container>
  );
};
