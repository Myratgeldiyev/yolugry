"use client";
import { Field, Radio, RadioGroup } from "@headlessui/react";
import clsx from "clsx";
import React, { Fragment } from "react";
import { Icon } from "../icon";
interface P {
  plans: { number: string; name: string }[];
}

export const SelectCheck = ({ plans }: P) => {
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
                  "flex items-center w-full justify-between py-4 hover:bg-[--gray-50] rounded-2xl px-3 cursor-pointer"
                )}
              >
                <div className="flex items-center w-full gap-x-3 justify-between">
                  <p className="text-[--green-200] ">{plan.name}</p>
                  {checked ? (
                    <Icon
                      type="check-fill"
                      color="#7445f6"
                      className="w-5 h-5"
                    />
                  ) : (
                    <Icon type="square" color="#b0b0b0" className="w-5 h-5" />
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
