import { useStoredValue } from '@/shared/hooks/client-state';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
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

export const DateInput: React.FC<DateInputProps> = ({
  onDateSelect,
  setIsOpen,
  className,
}) => {
  const m = useTranslations('Months');
  const w = useTranslations('Weeks');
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
  today.setHours(0, 0, 0, 0);
  const maxSelectableDate = new Date(today);
  maxSelectableDate.setDate(today.getDate() + 14);
  // 'Today' is highlighted when the stored choice is today's date.
  const storedDate = useStoredValue('selectedDate');
  const whichIsActive =
    !!storedDate &&
    new Date(storedDate).toDateString() === new Date().toDateString();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());

  const daysInMonth = (month: number, year: number) => {
    if (month === 1) {
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
    }
    return new Date(year, month + 1, 0).getDate();
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day);
    newDate.setHours(0, 0, 0, 0);

    if (newDate >= today && newDate <= maxSelectableDate) {
      const selectedDateWithOffset = new Date(newDate);
      selectedDateWithOffset.setDate(selectedDateWithOffset.getDate());

      const dateString = new Date(newDate);
      dateString.setDate(dateString.getDate() + 1);
      localStorage.setItem('selectedDate', newDate.toString());

      setSelectedDate(selectedDateWithOffset);
      onDateSelect(dateString);
      setIsOpen(false);
    }
  };

  const isSameDate = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };
  const renderDays = (month: number, year: number) => {
    const days = [];
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInCurrentMonth = daysInMonth(month, year);

    let blankDays = firstDayOfMonth - 1;
    if (blankDays < 0) blankDays += 7;

    for (let i = 0; i < blankDays; i++) {
      days.push(<span key={`blank-${i}`} className="w-10 h-10"></span>);
    }

    const storedDate = localStorage.getItem('selectedDate');
    const storedDateObj = storedDate ? new Date(storedDate) : null;

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const currentDay = new Date(year, month, day);
      currentDay.setHours(0, 0, 0, 0);
      const isSelected = selectedDate && isSameDate(currentDay, selectedDate);
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();

      const isStoredDate =
        storedDateObj && isSameDate(currentDay, storedDateObj);

      days.push(
        <span
          key={day}
          onClick={() => handleDateClick(day)}
          className={clsx(
            'flex items-center text-[16px] justify-center w-10 h-10 rounded-full font-semibold cursor-pointer',
            {
              'bg-(--orange-50) text-white': isStoredDate,
              'bg-(--orange-50)': whichIsActive,
              'text-gray-400 cursor-not-allowed':
                currentDay < today || currentDay > maxSelectableDate,
              'hover:bg-gray-200':
                currentDay >= today &&
                currentDay <= maxSelectableDate &&
                !isSelected,
              'bg-gray-200': isToday && !isSelected,
            },
          )}
        >
          {day}
        </span>,
      );
    }

    return days;
  };

  return (
    <div
      className={clsx(
        'flex bg-white rounded-2xl shadow-lg absolute top-[80px] lg:right-[750px]',
        className,
      )}
    >
      <div className="flex flex-col w-full">
        <div className="flex divide-x w-full">
          <div className="flex flex-col px-6 pt-5 pb-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <Button
                icon={
                  <Icon
                    type="arrow-right"
                    color="#f6a643"
                    className="w-9 h-9 rotate-180 hover:bg-gray-50"
                  />
                }
                onClick={() => setCurrentMonth(currentMonth - 1)}
                disabled={currentMonth === 0}
              />
              <div className="text-[18px] font-semibold">
                {months[currentMonth].name} {currentYear}
              </div>
              <Button
                icon={
                  <Icon
                    color="#f6a643"
                    type="arrow-right"
                    className="w-9 h-9 hover:bg-gray-50"
                  />
                }
                onClick={() => setCurrentMonth(currentMonth + 1)}
                disabled={currentMonth === 11}
              />
            </div>
            <div className="grid grid-cols-7 text-[18px] text-center text-gray-900 gap-1">
              {[
                w('Mo'),
                w('Tu'),
                w('We'),
                w('Th'),
                w('Fr'),
                w('Sa'),
                w('Su'),
              ].map((day) => (
                <span
                  key={day}
                  className="flex items-center justify-center w-10 h-10 rounded-full font-semibold"
                >
                  {day}
                </span>
              ))}
              {renderDays(currentMonth, currentYear)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
