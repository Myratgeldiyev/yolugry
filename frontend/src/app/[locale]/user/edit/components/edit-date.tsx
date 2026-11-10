import { useStoredValue } from '@/shared/hooks/client-state';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React from 'react';

interface DateInputProps {
  onDateSelect: (date: Date | null) => void;
  setIsOpen: (val: boolean) => void;
  className?: string;
  setDisabled: (val: boolean) => void;
}

type Month = {
  name: string;
  days: number;
};

export const EditDate: React.FC<DateInputProps> = ({
  onDateSelect,
  setIsOpen,
  className,
  setDisabled,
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
  today.setHours(0, 0, 0, 0);

  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
  const [currentMonth, setCurrentMonth] = React.useState<number>(0);
  const [currentYear, setCurrentYear] = React.useState<number>(2006);
  // Start the calendar on the previously chosen date, once it is readable.
  const storedDate = useStoredValue('selectedDate');
  const [syncedStored, setSyncedStored] = React.useState('');
  if (storedDate && storedDate !== syncedStored) {
    setSyncedStored(storedDate);
    const date = new Date(storedDate);
    setCurrentMonth(date.getMonth());
    setCurrentYear(date.getFullYear());
    setSelectedDay(date.getDate());
  }
  const [isYearSelection, setIsYearSelection] = React.useState<boolean>(false);
  const [currentYearRangeStart, setCurrentYearRangeStart] =
    React.useState<number>(1950);

  const daysInMonth = (month: number, year: number) => {
    if (month === 1) {
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
    }
    return new Date(year, month + 1, 0).getDate();
  };

  const formatDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day);
    newDate.setHours(0, 0, 0, 0);

    const nextDate = new Date(newDate);
    nextDate.setDate(newDate.getDate() + 1);

    setSelectedDate(formatDate(newDate));
    onDateSelect(nextDate);

    setDisabled(false);
    setSelectedDay(day);
    localStorage.setItem('selectedDate', newDate.toISOString());
    setIsOpen(false);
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

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const currentDay = new Date(year, month, day);
      currentDay.setHours(0, 0, 0, 0);

      days.push(
        <span
          key={day}
          onClick={() => handleDateClick(day)}
          className={clsx(
            'flex items-center text-[16px] justify-center w-10 h-10 rounded-full font-semibold cursor-pointer',
            { 'bg-[--orange-50] text-white': selectedDay === day },
          )}
        >
          {day}
        </span>,
      );
    }

    return days;
  };

  const handleYearClick = (year: number) => {
    setCurrentYear(year);
    setIsYearSelection(false);
  };

  const renderYears = () => {
    const years = [];
    const endYear = Math.min(currentYearRangeStart + 14, 2006);
    for (let year = currentYearRangeStart; year <= endYear; year++) {
      years.push(
        <span
          key={year}
          onClick={() => handleYearClick(year)}
          className="flex items-center text-[16px] justify-center w-10 h-10 rounded-full font-semibold cursor-pointer hover:bg-gray-200"
        >
          {year}
        </span>,
      );
    }
    return <div className="grid grid-cols-4 gap-4 text-center">{years}</div>;
  };

  const handleNextYearRange = () => {
    if (currentYearRangeStart + 15 <= 2006) {
      setCurrentYearRangeStart(currentYearRangeStart + 15);
    }
  };

  const handlePreviousYearRange = () => {
    if (currentYearRangeStart > 1950) {
      setCurrentYearRangeStart(currentYearRangeStart - 15);
    }
  };

  return (
    <div
      className={clsx(
        'flex bg-white rounded-2xl max-w-[300px] shadow-lg  right-0',
        className,
      )}
    >
      <div className="flex flex-col w-full">
        {/* Year Selection */}
        {isYearSelection ? (
          <>
            <div className="flex justify-between w-full items-center py-4">
              <Button
                icon={
                  <Icon
                    type="arrow-right"
                    color="#f6a643"
                    className="w-9 h-9 rotate-180 hover:bg-gray-50"
                  />
                }
                onClick={handlePreviousYearRange}
              />
              <div
                className="text-[18px] font-semibold cursor-pointer"
                onClick={() => setIsYearSelection(!isYearSelection)}
              >
                {currentYearRangeStart} -{' '}
                {Math.min(currentYearRangeStart + 14, 2006)}
              </div>

              <Button
                icon={
                  <Icon
                    color={
                      currentYearRangeStart + 15 > 2006 ? '#ccc' : '#f6a643'
                    }
                    type="arrow-right"
                    className="w-9 h-9 hover:bg-gray-50"
                  />
                }
                onClick={handleNextYearRange}
                disabled={currentYearRangeStart + 15 > 2006}
              />
            </div>
            <div className="flex overflow-hidden w-full justify-center px-6 pb-6 border-b max-h-[220px] border-gray-100">
              {renderYears()}
            </div>
          </>
        ) : (
          <div className="flex divide-x w-full px-2">
            <div className="flex flex-col px-1 pt-1 pb-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <Button
                  icon={
                    <Icon
                      type="arrow-right"
                      color="#f6a643"
                      className="w-9 h-9 rotate-180 hover:bg-gray-50"
                    />
                  }
                  onClick={() => {
                    if (currentMonth === 0) {
                      setCurrentMonth(11);
                      setCurrentYear(currentYear - 1);
                    } else {
                      setCurrentMonth(currentMonth - 1);
                    }
                  }}
                />
                <div className="text-[16px] font-semibold">
                  {months[currentMonth].name} {currentYear}
                </div>
                <Button
                  icon={
                    <Icon
                      color={
                        currentYear === 2006 && currentMonth === 11
                          ? '#ccc'
                          : '#f6a643'
                      }
                      type="arrow-right"
                      className="w-9 h-9 hover:bg-gray-50"
                    />
                  }
                  onClick={() => {
                    if (!(currentYear === 2006 && currentMonth === 11)) {
                      if (currentMonth === 11) {
                        setCurrentMonth(0);
                        setCurrentYear(currentYear + 1);
                      } else {
                        setCurrentMonth(currentMonth + 1);
                      }
                    }
                  }}
                  disabled={currentYear === 2006 && currentMonth === 11}
                />
              </div>
              <div className="grid grid-cols-7 gap-2 mt-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <div key={index} className="text-center font-semibold">
                    {day}
                  </div>
                ))}
                {renderDays(currentMonth, currentYear)}
              </div>
              {/* Year selection button */}
              <div
                className="flex items-center justify-end px-2 cursor-pointer"
                onClick={() => setIsYearSelection(true)}
              >
                <p className="px-2 py-1 rounded-lg border"> {currentYear}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
