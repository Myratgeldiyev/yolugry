import { Button } from '@/app/[locale]/components/button';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';

export const Success = () => {
  const ui = useTranslations('UI');
  const t = useTranslations('IndexPage');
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
      <h2 className="text-[--orange-50] text-[26px] text-center">
        {ui('thankYou')}
      </h2>
      <p className="font-semibold text-[18px] text-center">
        {ui('paymentDone')}
      </p>
      <p className="text-[--black-100] text-center">{ui('paymentRedirect')}</p>
      <Link href="/" className="w-full mt-2">
        <Button
          title={t('Home')}
          className="w-full h-[48px] !rounded-lg bg-[--black-100]"
        />
      </Link>
    </div>
  );
};
