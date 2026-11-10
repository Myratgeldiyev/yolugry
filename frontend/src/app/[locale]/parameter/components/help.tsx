import { Icon } from '@/app/[locale]/components/icon';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

export const Help = () => {
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');
  const h = useTranslations('Header');
  const locale = useLocale();
  return (
    <div className="flex flex-col gap-2 bg-white rounded-xl p-2">
      <h1 className="text-[18px] font-semibold px-2">{ui('help')}</h1>
      <Link
        href={`/${locale}/passengers`}
        className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[16px] ">{t('Passengers')}</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
      <Link
        href={`/${locale}/about-drivers`}
        className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[16px] ">{t('Driver')}</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
    </div>
  );
};
