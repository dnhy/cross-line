"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";
import { zhCN } from "date-fns/locale";

interface CalendarProps {
  /** 所有事件的日期字符串数组 (YYYY-MM-DD) */
  eventDates: string[];
  /** 当前选中的日期 (YYYY-MM-DD) */
  selectedDate: string | null;
  /** 日期选中回调 */
  onSelectDate: (date: string | null) => void;
}

export default function Calendar({
  eventDates,
  selectedDate,
  onSelectDate,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const eventDateSet = useMemo(
    () => new Set(eventDates),
    [eventDates],
  );

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const weekDays = ["一", "二", "三", "四", "五", "六", "日"];

  const prevMonth = () => setCurrentMonth((m) => subMonths(m, 1));
  const nextMonth = () => setCurrentMonth((m) => addMonths(m, 1));

  const handleDayClick = (day: Date) => {
    const dateStr = format(day, "yyyy-MM-dd");
    if (dateStr === selectedDate) {
      onSelectDate(null);
    } else {
      onSelectDate(dateStr);
    }
  };

  return (
    <motion.div
      className="bg-[#1a1a1e] border border-[#27272a] rounded-xl p-5 shadow-sm w-full"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Month Header */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#71717a] hover:text-[#e4e4e7] hover:bg-[#27272a] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h3 className="text-sm font-semibold text-[#e4e4e7] tracking-wide">
          {format(currentMonth, "yyyy 年 M 月", { locale: zhCN })}
        </h3>
        <button
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#71717a] hover:text-[#e4e4e7] hover:bg-[#27272a] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map((d) => (
          <div
            key={d}
            className="text-center text-[10px] font-medium text-[#52525b] tracking-wider py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        <AnimatePresence mode="popLayout">
          {days.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = selectedDate === dateStr;
            const hasEvent = eventDateSet.has(dateStr);
            const today = isToday(day);

            return (
              <motion.button
                key={dateStr}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={() => handleDayClick(day)}
                className={[
                  "relative flex flex-col items-center justify-center h-10 rounded-lg text-xs transition-all cursor-pointer",
                  isCurrentMonth
                    ? "text-[#d4d4d8]"
                    : "text-[#3f3f46]",
                  isSelected
                    ? "bg-[#e4e4e7] text-[#18181b] font-semibold"
                    : today
                      ? "bg-[#27272a]/50"
                      : "hover:bg-[#27272a]",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span>{format(day, "d")}</span>
                {hasEvent && (
                  <span
                    className={`absolute bottom-1.5 w-1 h-1 rounded-full ${
                      isSelected ? "bg-[#18181b]" : "bg-red-500"
                    }`}
                  />
                )}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[#27272a] text-[10px] text-[#71717a]">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span>有活动</span>
        </div>
        {selectedDate && (
          <button
            onClick={() => onSelectDate(null)}
            className="ml-auto text-[#a1a1aa] hover:text-white transition-colors cursor-pointer"
          >
            清除筛选
          </button>
        )}
      </div>
    </motion.div>
  );
}
