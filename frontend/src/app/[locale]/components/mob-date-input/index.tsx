import { useStoredValue } from '@/shared/hooks/client-state';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import { Button } from '../button';
import { Icon } from '../icon';

interface DateInputProps {
  onDateSelect: (date: Date | null) => void;
  setIsOpen: (val: boolean) => void;
  className?: string;
}

type Month = {
  name: string;
  days: number;
};

export const MobDateInput: React.FC<DateInputProps> = ({
  onDateSelect,
  setIsOpen,
  className,
}) => {
  const m = useTranslations('Months');
  const months: Month[] = [
    { name: m('January'), days: 31 },
    { name: m('February'), days: 28 },
    { name: m('March'), days: 31 },
    { name: m('April'), days: 30 },
    { name: m('May'), days: 31 },
    { name: m('June'), days: 30 },
    { name: m('July'), days: 31 },
    { name: m('August'), days: 31 },
    { name: m('September'), days: 30 },
    { name: m('October'), days: 31 },
    { name: m('November'), days: 30 },
    { name: m('December'), days: 31 },
  ];

  const today = new Date();
  const maxSelectableDate = new Date(today);
  maxSelectableDate.setDate(today.getDate() + 14);

  const t = useTranslations('Weeks');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const storedDate = useStoredValue('selectedDate');
  const [syncedStored, setSyncedStored] = useState('');
  if (storedDate && storedDate !== syncedStored) {
    setSyncedStored(storedDate);
    setSelectedDate(new Date(storedDate));
  }
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());

  const isLeapYear = (year: number) =>
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

  const daysInMonth = (month: number, year: number) => {
    if (month === 1) {
      return isLeapYear(year) ? 29 : 28;
    }
    return new Date(year, month + 1, 0).getDate();
  };

  const handleDateClick = (day: number, month: number, year: number) => {
    const newDate = new Date(year, month, day);
    console.log(`Clicked Date: ${newDate.toDateString()}`);
    console.log(
      `Selected Date: ${selectedDate ? selectedDate.toDateString() : 'None'}`,
    );

    if (newDate >= today && newDate <= maxSelectableDate) {
      const selectedDateWithOffset = new Date(newDate);
      selectedDateWithOffset.setDate(selectedDateWithOffset.getDate() + 1);
      const dateString = new Date(newDate);
      dateString.setDate(dateString.getDate() + 1);
      localStorage.setItem('selectedDate', newDate.toString());
      setSelectedDate(selectedDateWithOffset);

      onDateSelect(selectedDateWithOffset);
      setIsOpen(false);
    }
  };
  const renderDays = (month: number, year: number) => {
    const days = [];
    const daysInCurrentMonth = daysInMonth(month, year);

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const date = new Date(year, month, day);
      const isToday =
        date.getUTCDate() === today.getUTCDate() &&
        date.getUTCMonth() === today.getUTCMonth() &&
        date.getUTCFullYear() === today.getUTCFullYear();

      const isSelected =
        selectedDate &&
        date.getUTCDate() === selectedDate.getUTCDate() &&
        date.getUTCMonth() === selectedDate.getUTCMonth() &&
        date.getUTCFullYear() === selectedDate.getUTCFullYear();

      const isPast = date < today;
      const isBeyondMaxDate = date > maxSelectableDate;

      days.push(
        <span
          key={day}
          onClick={() =>
            !isPast && !isBeyondMaxDate && handleDateClick(day, month, year)
          }
          className={clsx(
            'flex items-center text-[16px] justify-center w-10 h-10 rounded-full font-semibold cursor-pointer',
            {
              'bg-(--brand-100) text-white': isSelected,
              'bg-gray-200': isToday && !isSelected,
              'hover:bg-gray-200':
                !isToday && !isSelected && !isPast && !isBeyondMaxDate,
              'text-gray-400 cursor-not-allowed': isPast || isBeyondMaxDate,
            },
          )}
        >
          {day}
        </span>,
      );
    }

    return days;
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const nextMonth = (currentMonth + 1) % 12;
  const nextMonthYear = nextMonth === 0 ? currentYear + 1 : currentYear;

  return (
    <div
      className={clsx(
        'flex bg-white rounded-2xl shadow-lg w-full absolute z-10 h-screen top-0 mt-3 left-0',
        className,
      )}
    >
      <div className="flex flex-col w-full">
        {/* Current Month */}
        <div className="flex justify-between px-6 pt-5 items-center pb-6 border-b border-gray-100">
          <div className="text-[15px] text-center w-full font-semibold">
            {months[currentMonth].name} {currentYear}
          </div>
          <Button
            className="px-0! w-0"
            icon={<Icon type="close" color="#000" />}
            onClick={() => setIsOpen(false)}
          />
        </div>
        <div className="grid grid-cols-7 text-[18px] text-center text-gray-900 gap-1 px-6">
          {[t('Mo'), t('Tu'), t('We'), t('Th'), t('Fr'), t('Sa'), t('Su')].map(
            (day) => (
              <span
                key={day}
                className="flex items-center justify-center w-10 h-10 rounded-full font-semibold"
              >
                {day}
              </span>
            ),
          )}
          {renderDays(currentMonth, currentYear)}
        </div>

        {/* Next Month */}
        <div className="flex justify-between px-6 pt-5 items-center pb-6 border-t border-gray-100 mt-4">
          <div className="text-[15px] text-center w-full font-semibold">
            {months[nextMonth].name} {nextMonthYear}
          </div>
        </div>
        <div className="grid grid-cols-7 text-[18px] text-center text-gray-900 gap-1 px-6">
          {[t('Mo'), t('Tu'), t('We'), t('Th'), t('Fr'), t('Sa'), t('Su')].map(
            (day) => (
              <span
                key={day}
                className="flex items-center justify-center w-10 h-10 rounded-full font-semibold"
              >
                {day}
              </span>
            ),
          )}
          {renderDays(nextMonth, nextMonthYear)}
        </div>
      </div>
    </div>
  );
};
