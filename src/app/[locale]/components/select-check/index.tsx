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
  let [selected, setSelected] = React.useState(plans[0].name);

  const handleChange = (plan: any) => {
    setSelected(plan.name);
    setGoingTimeFrom(plan.valueFrom);
    setGoingTimeTo(plan.valueTo);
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
              'flex items-center w-full justify-between py-4 hover:bg-[--gray-50] rounded-2xl px-3 cursor-pointer',
              selected === plan.name ? 'bg-gray-200' : 'bg-white',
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
