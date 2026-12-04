import React from 'react';
import { Habit } from '../types/habit';
import { formatWeekRangeLabel, getWeekDatesForIso } from '../utils/dateHelpers';
import { getScheduledHabitsForDate, isHabitCompletedOnDate } from '../utils/habitCalculations';

interface WeeklyOverviewProps {
  habits: Habit[];
  logs: Record<string, string[]>;
  todayIso: string;
  onOpenCalendar: () => void;
}

export const WeeklyOverview: React.FC<WeeklyOverviewProps> = ({
  habits,
  logs,
  todayIso,
  onOpenCalendar,
}) => {
  const weekDates = getWeekDatesForIso(todayIso);
  const weekRangeLabel = formatWeekRangeLabel(weekDates);

  return (
    <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Weekly Overview
          </h2>
          <p className="text-body-sm text-on-surface-variant">{weekRangeLabel}</p>
        </div>
        <button
          type="button"
          onClick={onOpenCalendar}
          className="font-label text-label-md text-primary-ink hover:underline"
        >
          Calendar
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end pt-2">
        {weekDates.map((day) => {
          const isFuture = day.iso > todayIso;
          const isToday = day.iso === todayIso;
          const scheduled = isFuture ? [] : getScheduledHabitsForDate(habits, day.iso);
          const completed = isFuture
            ? 0
            : scheduled.filter((h) => isHabitCompletedOnDate(h.id, day.iso, logs)).length;
          const pct =
            scheduled.length > 0 && !isFuture
              ? Math.round((completed / scheduled.length) * 100)
              : 0;
          const barHeight = isFuture ? 12 : Math.max(pct, 10);

          return (
            <div key={day.iso} className="flex flex-col items-center gap-2">
              <div
                title={`${day.label}: ${
                  isFuture
                    ? 'Upcoming'
                    : `${completed}/${scheduled.length} (${pct}%)`
                }`}
                className={`w-full h-24 rounded-md flex items-end p-1 ${
                  isToday
                    ? 'bg-soft-lavender border-2 border-primary'
                    : 'bg-surface-container-low'
                }`}
              >
                <div
                  className={`w-full rounded-sm transition-all duration-200 ${
                    isFuture
                      ? 'bg-surface-container-highest'
                      : isToday
                      ? 'bg-primary-container'
                      : pct === 100
                      ? 'bg-primary'
                      : 'bg-primary/80'
                  }`}
                  style={{ height: `${barHeight}%` }}
                />
              </div>
              {isToday ? (
                <span className="px-1.5 py-0.5 rounded-sm bg-primary text-on-primary font-label text-label-sm">
                  {day.label}
                </span>
              ) : (
                <span className="font-label text-label-md text-on-surface-variant">
                  {day.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
