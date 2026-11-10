'use client';
import { useTranslations } from 'next-intl';
import { SITE_URL } from '@/shared/config/env';
import { Button } from '@/app/[locale]/components/button';
import { SelectBank } from '../select-bank';
import { ICreatePay, IPlans } from '@/services/subscriptions/interfaces';
import React from 'react';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { useRouter } from 'next/navigation';

interface P {
  plans: IPlans[];
  duration: string;
}

export const PremiumPlans = ({ plans, duration }: P) => {
  const ui = useTranslations('UI');
  const [result, setResult] = React.useState<ICreatePay>();
  const [bankId, setBankId] = React.useState<string>('');
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const router = useRouter();
  const convertMillisecondsToDays = (milliseconds: any) => {
    const millisecondsInADay = 24 * 60 * 60 * 1000;
    return milliseconds / millisecondsInADay;
  };
  const createPayment = useSubStore((state) => state.createPayment);
  const handleCreatePayment = (plan_id: string) => {
    const data = new FormData();
    data.append('bank_id', bankId);
    data.append('plan_id', plan_id);
    data.append('return_url', `${SITE_URL}/premium/return`);
    data.append('fail_url', `${SITE_URL}/premium`);
    data.append('language', 'ru');
    createPayment(data).then((payment) => {
      setResult(payment);
    });
    router.replace(result?.formUrl.toString() || '');
  };
  React.useEffect(() => {
    if (bankId) {
      setDisabled(false);
    } else [setDisabled(true)];
  }, [bankId]);
  React.useEffect(() => {
    if (result?.formUrl) {
      router.replace(result.formUrl.toString());
      localStorage.setItem('orderId', result?.orderId || '');
    }
  }, [result, router]);
  return (
    <div className="flex flex-col w-full mt-2">
      {plans.map((plan) =>
        plan.id.toString() === duration ? (
          <div className="flex flex-col w-full " key={plan.id}>
            <h2 className="text-[26px]">{ui('pay')}</h2>
            <p className="">{plan.name}</p>
            <div className="flex flex-col w-full gap-2 mt-5">
              <div className="flex items-center w-full justify-between">
                <p className="font-bold text-[16px]">Type:</p>
                <span>{plan.plan_id}</span>
              </div>
              <div className="flex items-center w-full justify-between">
                <p className="font-bold text-[16px]">Duration</p>
                <span>{convertMillisecondsToDays(plan.duration)}</span>
              </div>

              <SelectBank setVal={setBankId} />

              <div className="w-full mt-1 flex text-[18px] items-center justify-center">
                <p>
                  <span className="text-[32px] font-bold">
                    {plan.price} TMT /
                  </span>
                  month
                </p>
              </div>
              <button
                disabled={disabled}
                onClick={() => handleCreatePayment(plan.plan_id)}
                className="rounded-lg w-full disabled:opacity-90 text-white mt-4 h-[58px] !bg-[--black-100]"
              >
                Go to pay
              </button>
            </div>
          </div>
        ) : (
          <></>
        ),
      )}
    </div>
  );
};
