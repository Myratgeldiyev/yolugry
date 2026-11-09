import { Button } from '@/app/[locale]/components/button';
import Image from 'next/image';
import Link from 'next/link';

export const Success = () => {
  return (
    <div className="flex flex-col w-full gap-3 items-center justify-center">
      <div>
        <Image
          src="/succes2.png"
          alt="success"
          className="w-[208px] h-[208px]"
          width={280}
          height={280}
        />
      </div>
      <h2 className="text-[--orange-50] text-[26px] text-center">Thank you!</h2>
      <p className="font-semibold text-[18px] text-center">
        Payment done Succesfully{' '}
      </p>
      <p className="text-[--black-100] text-center">
        You will be redirected to home page shortly or click here to return to
        home page
      </p>
      <Link href="/" className="w-full mt-2">
        <Button
          title="Home"
          className="w-full h-[48px] !rounded-lg bg-[--black-100]"
        />
      </Link>
    </div>
  );
};
