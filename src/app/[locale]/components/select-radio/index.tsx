'use client';
import clsx from 'clsx';
import React from 'react';
import { Icon } from '../icon';

interface P {
  plans: { icon: string; name: string; type: string }[];
  setIsFilterValue: (val: string) => void;
}

export const SelectRadio = ({ plans, setIsFilterValue }: P) => {
  let [selected, setSelected] = React.useState(plans[0].type);

  const handleChange = (planType: string) => {
    if (planType !== selected) {
      setSelected(planType);
      setIsFilterValue(planType);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className="flex items-center gap-2 w-full"
          onClick={() => handleChange(plan.type)}
        >
          <div className="w-full ">
            <div
              className={clsx(
                'flex items-center w-full justify-between rounded-2xl px-3 cursor-pointer',
                selected === plan.type ? 'bg-gray-200' : 'bg-white',
              )}
            >
              <div className="flex items-center w-full py-2 gap-x-3 justify-between">
                <p className="text-black font-medium text-[16px]">
                  {plan.name}
                </p>
                {selected === plan.type ? (
                  <Icon
                    type="select-circle"
                    color="#f6a643"
                    className="w-5 h-5"
                  />
                ) : (
                  <Icon type="circle" color="#b0b0b0" className="w-5 h-5" />
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
