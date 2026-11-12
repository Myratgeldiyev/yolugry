'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import {
  createPayment,
  getPlans,
  getUserSubscription,
} from '@/services/subscriptions/api';
import { IPlans, IUserSub } from '@/services/subscriptions/interfaces';
import { useIsLoggedIn } from '@/shared/hooks/client-state';
import { useDateLabel } from '@/shared/hooks/date-label';
import { toLocalDateString } from '@/shared/lib/date';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';

const FEATURES = [
  'FeatureUnlimited',
  'FeatureRanking',
  'FeatureBadge',
] as const;

export const Premium = () => {
  const t = useTranslations('Premium');
  const locale = useLocale();
  const dateLabel = useDateLabel();
  const isLoggedIn = useIsLoggedIn();
  const [plans, setPlans] = React.useState<IPlans[] | null>(null);
  const [sub, setSub] = React.useState<IUserSub | null>(null);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    getPlans()
      .then(setPlans)
      .catch(() => setPlans([]));
  }, []);
  React.useEffect(() => {
    if (!isLoggedIn) return;
    getUserSubscription()
      .then(setSub)
      .catch(() => {});
  }, [isLoggedIn]);

  const plan = plans?.find((p) => p.plan_id === picked) ?? plans?.[0];

  const pay = async () => {
    if (!plan) return;
    setPaying(true);
    setError(null);
    try {
      const { formUrl } = await createPayment(plan.plan_id);
      window.location.assign(formUrl);
    } catch (e) {
      setError((e as { message?: string })?.message || t('PaymentFailed'));
      setPaying(false);
    }
  };

  if (!plans) return <BaseSkeleton className="w-full !h-[420px]" />;

  return (
    <div className="flex flex-col w-full gap-5">
      <h1 className="text-[26px] font-semibold flex items-center gap-2">
        <Icon type="pre-star" />
        Premium
      </h1>
      {sub?.is_active && sub.end_date && (
        <p
          role="status"
          className="rounded-xl bg-[#E8F7F0] px-4 py-3 text-[#1F6F4F]"
        >
          {t('ActiveUntil', {
            date: dateLabel(toLocalDateString(new Date(sub.end_date))),
          })}
        </p>
      )}

      <div
        role="tablist"
        aria-label={t('ChoosePlan')}
        className="w-full flex gap-1 bg-[#EFEEF3] rounded-xl p-1"
      >
        {plans.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={p.plan_id === plan?.plan_id}
            onClick={() => setPicked(p.plan_id)}
            className={clsx(
              'flex-1 py-2 px-3 rounded-lg font-semibold',
              p.plan_id === plan?.plan_id
                ? 'bg-[--black-100] text-white'
                : 'bg-white text-black',
            )}
          >
            {p.name}
            {p.discount_percent > 0 && (
              <span className="ml-1 text-[12px] text-[--orange-50]">
                −{p.discount_percent}%
              </span>
            )}
          </button>
        ))}
      </div>

      {plan && (
        <div role="tabpanel" className="flex flex-col gap-4">
          <p className="text-[--gray-150]">{plan.description}</p>
          <ul className="flex flex-col gap-2">
            {FEATURES.map((key) => (
              <li key={key} className="flex items-center gap-2">
                <Icon type="checked" color="#21BE79" className="w-5 h-5" />
                {t(key)}
              </li>
            ))}
          </ul>
          <p className="text-center">
            <span className="text-[32px] font-bold">{plan.price} TMT</span>{' '}
            <span className="text-[--gray-150]">
              / {t('Days', { n: plan.duration_days })}
            </span>
          </p>

          {isLoggedIn ? (
            <Button
              title={sub?.is_active ? t('Extend') : t('PayByCard')}
              isLoading={paying}
              disabled={paying}
              onClick={pay}
              className="w-full h-[56px] !rounded-lg bg-[--black-100]"
            />
          ) : (
            <Link href={`/${locale}/register`} className="w-full">
              <Button
                title={t('LoginToBuy')}
                className="w-full h-[56px] !rounded-lg bg-[--black-100]"
              />
            </Link>
          )}
          {error && (
            <p role="alert" className="text-red-600 text-center">
              {error}
            </p>
          )}
          <p className="text-[12px] text-[--gray-150] text-center">
            {t('TestModeNote', { usd: plan.charge_usd })}
          </p>
        </div>
      )}

      <Link
        href={`/${locale}/giftcard`}
        className="flex items-center justify-center gap-2 font-semibold underline"
      >
        <Icon type="gift-card" color="#000" className="w-5 h-5" />
        {t('HaveGiftCard')}
      </Link>
    </div>
  );
};
