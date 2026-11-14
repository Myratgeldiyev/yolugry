'use client';
import { Button } from '@/app/[locale]/components/button';
import { Loading } from '@/app/[locale]/components/loading';
import { getPaymentStatus } from '@/services/subscriptions/api';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import { Success } from '../components/success';

// Stripe redirects here before or after its webhook arrives; wait for it.
const POLL_MS = 2000;
const MAX_POLLS = 15;

type State = 'checking' | 'active' | 'waiting' | 'failed';

const PaymentResult = () => {
  const t = useTranslations('Premium');
  const locale = useLocale();
  const order = useSearchParams().get('order') ?? '';
  const [state, setState] = React.useState<State>('checking');

  React.useEffect(() => {
    if (!order) return;
    let polls = 0;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      getPaymentStatus(order)
        .then((res) => {
          if (res.status === 'paid' && res.is_premium) setState('active');
          else if (res.status === 'expired') setState('failed');
          else if (++polls >= MAX_POLLS) setState('waiting');
          else timer = setTimeout(check, POLL_MS);
        })
        .catch(() => setState('failed'));
    };
    check();
    return () => clearTimeout(timer);
  }, [order]);

  if (!order || state === 'failed') {
    return (
      <div className="flex flex-col gap-4 items-center text-center">
        <p className="text-[18px] font-semibold">{t('NotPaid')}</p>
        <Link href={`/${locale}/premium`} className="w-full">
          <Button
            title={t('BackToPremium')}
            className="w-full h-[48px] rounded-lg! bg-(--black-100)"
          />
        </Link>
      </div>
    );
  }
  if (state === 'checking') {
    return (
      <div className="flex flex-col gap-4 items-center">
        <Loading />
        <p className="text-(--gray-150)">{t('Checking')}</p>
      </div>
    );
  }
  if (state === 'waiting') {
    return (
      <p role="status" className="text-center">
        {t('StillProcessing')}
      </p>
    );
  }
  return <Success />;
};

export default function PremiumReturnPage() {
  return (
    <Container>
      <div className="w-full flex gap-x-5 mb-5 lg:mt-20 pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full lg:mt-0 lg:w-[45%] md:shadow-m flex flex-col md:bg-white rounded-3xl py-8 px-3 lg:px-7">
          <Suspense>
            <PaymentResult />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
