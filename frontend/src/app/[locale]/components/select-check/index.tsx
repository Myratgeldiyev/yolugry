'use client';
import clsx from 'clsx';
import React from 'react';
import { Icon } from '../icon';

interface P {
  plans: { number: string; name: string; valueFrom: string; valueTo: string }[];
  setGoingTimeFrom: (val: string) => void;
  setGoingTimeTo: (val: string) => void;
}

export const SelectCheck = ({ plans, setGoingTimeFrom, setGoingTimeTo }: P) => {
  // Nothing selected = any time; clicking the selected option clears it.
  const [selected, setSelected] = React.useState<string | null>(null);

  const handleChange = (plan: P['plans'][number]) => {
    const clear = selected === plan.name;
    setSelected(clear ? null : plan.name);
    setGoingTimeFrom(clear ? '' : plan.valueFrom);
    setGoingTimeTo(clear ? '' : plan.valueTo);
  };

  return (
    <div className="flex flex-col w-full gap-2">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className="flex items-center gap-2 w-full"
          onClick={() => handleChange(plan)}
        >
          <div
            className={clsx(
              'flex items-center w-full justify-between py-4 hover:bg-(--gray-50) rounded-2xl px-3 cursor-pointer',
              selected === plan.name ? '' : 'bg-white',
            )}
          >
            <div className="flex items-center w-full gap-x-3 justify-between">
              <p className="text-black">{plan.name}</p>
              {selected === plan.name ? (
                <Icon type="check-fill" color="#f6a643" className="w-5 h-5" />
              ) : (
                <Icon type="square" color="#b0b0b0" className="w-5 h-5" />
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
