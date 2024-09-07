import React, { useState } from "react";
import { Button } from "../button";
import { Icon } from "../icon";
import clsx from "clsx";
import { useTranslations } from "next-intl";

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
  const m = useTranslations("Months");
  const months: Month[] = [
    { name: m("January"), days: 31 },
    { name: m("February"), days: 28 },
    { name: m("March"), days: 31 },
    { name: m("April"), days: 30 },
    { name: m("May"), days: 31 },
    { name: m("June"), days: 30 },
    { name: m("July"), days: 31 },
    { name: m("August"), days: 31 },
    { name: m("September"), days: 30 },
    { name: m("October"), days: 31 },
    { name: m("November"), days: 30 },
    { name: m("December"), days: 31 },
  ];
  const today = new Date();
  const maxSelectableDate = new Date(today);
  maxSelectableDate.setDate(today.getDate() + 14);
  const t = useTranslations("Weeks");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());

  const daysInMonth = (month: number, year: number) => {
    if (month === 1) {
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
    }
    return new Date(year, month + 1, 0).getDate();
  };

  const handlePrevMonth = () => {
    if (
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    ) {
      return;
    }
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (
      currentMonth === today.getMonth() + 1 &&
      currentYear === today.getFullYear()
    ) {
      return;
    }
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentYear, currentMonth, day + 1);
    setSelectedDate(newDate);
    onDateSelect(newDate);
    setIsOpen(false);
  };

  const renderDays = () => {
    const days = [];
    const daysInCurrentMonth = daysInMonth(currentMonth, currentYear);

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const currentDay = new Date(currentYear, currentMonth, day);

      const isToday =
        day === today.getDate() &&
        currentMonth === today.getMonth() &&
        currentYear === today.getFullYear();

      const isSelected =
        selectedDate &&
        selectedDate.getDate() === day &&
        selectedDate.getMonth() === currentMonth &&
        selectedDate.getFullYear() === currentYear;

      const isBeforeToday = currentDay < today;
      const isAfterMaxSelectableDate = currentDay > maxSelectableDate;

      days.push(
        <span
          key={day}
          onClick={() =>
            !isBeforeToday && !isAfterMaxSelectableDate && handleDateClick(day)
          }
          className={clsx(
            "flex items-center text-[16px] justify-center w-10 h-10 rounded-full font-semibold cursor-pointer",
            {
              "bg-[--brand-100] text-white": isSelected,
              "bg-gray-200": isToday && !isSelected,
              "hover:bg-gray-200":
                !isToday &&
                !isSelected &&
                !isBeforeToday &&
                !isAfterMaxSelectableDate,
              "text-gray-400 cursor-not-allowed":
                isBeforeToday || isAfterMaxSelectableDate,
            }
          )}
        >
          {day}
        </span>
      );
    }

    return days;
  };

  return (
    <div
      className={clsx(
        "flex bg-white rounded-2xl shadow-lg absolute top-[80px] lg:right-[750px]",
        className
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
                onClick={handlePrevMonth}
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
                onClick={handleNextMonth}
              />
            </div>
            <div className="grid grid-cols-7 text-[18px] text-center text-gray-900 gap-1">
              {[
                t("Mo"),
                t("Tu"),
                t("We"),
                t("Th"),
                t("Fr"),
                t("Sa"),
                t("Su"),
              ].map((day) => (
                <span
                  key={day}
                  className="flex items-center justify-center w-10 h-10 rounded-full font-semibold"
                >
                  {day}
                </span>
              ))}
              {renderDays()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
