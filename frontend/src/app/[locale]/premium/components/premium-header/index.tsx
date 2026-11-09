import { IPlans } from '@/services/subscriptions/interfaces';
import React, { useState } from 'react';

interface P {
  setIsOpen: (componentName: string) => void;
  plans: IPlans[];
}

export const PremiumHeader: React.FC<P> = ({ setIsOpen, plans }) => {
  const [activeButton, setActiveButton] = useState<string>('4');
  const id = plans.find((plan) => plan.duration);
  const handleButtonClick = (button: string) => {
    setActiveButton(button);
    setIsOpen(button);
    localStorage.setItem('activeComponent', button);
  };

  return (
    <div className="w-full mt-3 flex justify-between gap-1 bg-[#EFEEF3] rounded-xl p-1">
      {plans.map((plan) => {
        return (
          <>
            <button
              onClick={() => handleButtonClick(plan.id.toString())}
              className={`py-2 px-4 w-[33%] rounded-lg  ${
                activeButton === plan.id.toString()
                  ? 'bg-[--black-100] text-white'
                  : 'bg-white text-black'
              }`}
            >
              {plan.name}
            </button>
          </>
        );
      })}
    </div>
  );
};
