'use client';
import { Button } from '@/app/[locale]/components/button';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

/** Stripe's cancel_url: the user left Checkout without paying. */
export default function PremiumFailPage() {
  const t = useTranslations('Premium');
  const locale = useLocale();
  return (
    <Container>
      <div className="w-full flex gap-x-5 mb-5 lg:mt-20 pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:mt-0 lg:w-[45%] md:shadow-m flex flex-col gap-4 items-center text-center md:bg-white rounded-3xl py-8 px-3 lg:px-7">
          <h1 className="text-[22px] font-semibold">{t('Canceled')}</h1>
          <p className="text-[--gray-150]">{t('CanceledText')}</p>
          <Link href={`/${locale}/premium`} className="w-full">
            <Button
              title={t('BackToPremium')}
              className="w-full h-[48px] !rounded-lg bg-[--black-100]"
            />
          </Link>
        </div>
      </div>
    </Container>
  );
}
