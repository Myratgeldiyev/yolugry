'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { activateGiftCard } from '@/services/subscriptions/api';
import { DEMO_MODE } from '@/shared/config/env';
import { useDateLabel } from '@/shared/hooks/date-label';
import { toLocalDateString } from '@/shared/lib/date';
import { Card } from '@/shared/ui/card';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';

const DEMO_CODE = 'YOLUGRY-DEMO';

export const GiftCard = () => {
  const ui = useTranslations('UI');
  const t = useTranslations('Premium');
  const locale = useLocale();
  const router = useRouter();
  const dateLabel = useDateLabel();
  const [code, setCode] = React.useState('');
  const [sending, setSending] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSending(true);
    try {
      const sub = await activateGiftCard(code.trim());
      const until = sub.end_date
        ? dateLabel(toLocalDateString(new Date(sub.end_date)))
        : '';
      toast.success(t('ActiveUntil', { date: until }));
      router.push(`/${locale}/premium`);
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message || ui('somethingWrong'),
      );
      setSending(false);
    }
  };

  return (
    <Card className="w-full gap-2">
      <Button
        icon={
          <Icon
            type="narrow-right"
            className="rotate-180 w-7 h-7"
            color="#000"
          />
        }
        aria-label={ui('back')}
        onClick={() => router.back()}
        className="self-start! lg:hidden px-0!"
      />
      <h1 className="text-[22px] font-semibold">{ui('giftCardTitle')}</h1>
      <p>{ui('giftCardText')}</p>
      <form onSubmit={submit} className="flex flex-col gap-1">
        <label htmlFor="gift-code" className="font-semibold">
          {ui('promoCode')}
        </label>
        <div className="flex items-center border rounded-xl px-3 py-1 gap-2">
          <Icon type="gift-card" className="w-5 h-5" color="#000" />
          <input
            id="gift-code"
            type="text"
            autoComplete="off"
            maxLength={32}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="XXXX-XXXX"
            className="w-full outline-hidden px-1 py-2 uppercase"
          />
        </div>
        {DEMO_MODE && (
          <p className="text-[13px] text-(--gray-150) mt-1">
            {t('DemoCodeHint')}{' '}
            <button
              type="button"
              onClick={() => setCode(DEMO_CODE)}
              className="font-mono font-semibold underline"
            >
              {DEMO_CODE}
            </button>
          </p>
        )}
        <Button
          type="submit"
          title={ui('giftCardApply')}
          isLoading={sending}
          disabled={!code.trim() || sending}
          className="w-full bg-(--black-100) rounded-lg! mt-5 h-[52px]"
        />
      </form>
      <Link href={`/${locale}/premium`} className="text-center underline mt-2">
        {t('BackToPremium')}
      </Link>
    </Card>
  );
};
