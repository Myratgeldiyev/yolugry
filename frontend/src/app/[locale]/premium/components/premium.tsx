'use client';
import { useStoredValue } from '@/shared/hooks/client-state';
import React, { useState, useEffect } from 'react';
import { PremiumHeader } from './premium-header';

import { PremiumPlans } from './plans';
import { Button } from '@headlessui/react';
import { Success } from './success';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { IPlans } from '@/services/subscriptions/interfaces';

export const Premium = () => {
  const savedComponent = useStoredValue('activeComponent');
  const [picked, setPicked] = React.useState<string | null>(null);
  const activeComponent = picked ?? (savedComponent || '4');
  const [open, setOpen] = React.useState<boolean>(true);
  const [plans, setPlans] = React.useState<IPlans[]>([]);
  const getplans = useSubStore((state) => state.getPlans);
  const setIsOpen = (componentName: string) => {
    setPicked(componentName);
    localStorage.setItem('activeComponent', componentName);
  };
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
