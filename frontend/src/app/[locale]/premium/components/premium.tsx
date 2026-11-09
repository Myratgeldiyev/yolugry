'use client';
import React, { useState, useEffect } from 'react';
import { PremiumHeader } from './premium-header';

import { PremiumPlans } from './plans';
import { Button } from '@headlessui/react';
import { Success } from './success';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { IPlans } from '@/services/subscriptions/interfaces';

export const Premium = () => {
  const [activeComponent, setActiveComponent] = React.useState<string>('4');
  const [open, setOpen] = React.useState<boolean>(true);
  const [plans, setPlans] = React.useState<IPlans[]>([]);
  const getplans = useSubStore((state) => state.getPlans);
  const setIsOpen = (componentName: string) => {
    setActiveComponent(componentName);
    localStorage.setItem('activeComponent', componentName);
  };
  React.useEffect(() => {
    const savedComponent = localStorage.getItem('activeComponent');
    if (savedComponent) {
      setActiveComponent(savedComponent);
    } else {
      setActiveComponent(activeComponent);
    }
  }, [activeComponent]);
  React.useEffect(() => {
    getplans(activeComponent).then((plans) => setPlans(plans));
  }, [activeComponent, getplans]);
  return (
    <div className="w-full flex flex-col ">
      {open ? (
        <>
          <PremiumHeader setIsOpen={setIsOpen} plans={plans} />
          <PremiumPlans plans={plans} duration={activeComponent} />
        </>
      ) : (
        <Success />
      )}
    </div>
  );
};
