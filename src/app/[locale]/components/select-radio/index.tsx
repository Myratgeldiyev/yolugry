'use client';
import { Field, Radio, RadioGroup } from '@headlessui/react';
import clsx from 'clsx';
import React, { Fragment } from 'react';
import { Icon } from '../icon';
interface P {
  plans: { icon: string; name: string; type: string }[];
  setIsFilterValue: (val: string) => void;
}

export const SelectRadio = ({ plans, setIsFilterValue }: P) => {
  let [selected, setSelected] = React.useState(plans[0]);

  return (
    <RadioGroup
      value={selected}
      onChange={setSelected}
      aria-label="Server size"
    >
      {plans.map((plan) => (
        <Field key={plan.name} className="flex items-center gap-2 w-full ">
          <Radio as={Fragment} value={plan}>
            {({ checked }) => (
              <div
                className={clsx(
                  'flex items-center w-full justify-between rounded-2xl px-3 cursor-pointer',
                )}
                onClick={() => setIsFilterValue(plan.type)}
              >
                <div className="flex items-center w-full py-2 gap-x-3 justify-between">
                  <p className="text-black font-medium text-[16px]">
                    {plan.name}
                  </p>
                  {checked ? (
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
            )}
          </Radio>
        </Field>
      ))}
    </RadioGroup>
  );
};
