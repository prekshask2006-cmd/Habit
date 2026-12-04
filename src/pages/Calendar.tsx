import React, { useMemo, useState } from 'react';
import { useHabits } from '../context/HabitContext';
import {
  formatIsoDate,
  formatShortDisplayDate,
  getMonthYearLabel,
  parseIsoDate,
} from '../utils/dateHelpers';
import {
  getScheduledHabitsForDate,
  isHabitCompletedOnDate,
} from '../utils/habitCalculations';

export const Calendar: React.FC = () => {
  const {
    state: { habits, logs },
    todayIso,
    toggleHabitForDate,
  } = useHabits();

  const initialDate = parseIsoDate(todayIso);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedIso, setSelectedIso] = useState(todayIso);

  const daysInMonth = useMemo(
    () => new Date(viewYear, viewMonth + 1, 0).getDate(),
    [viewYear, viewMonth]
  );

  const startOffset = useMemo(() => {
    const jsDay = new Date(viewYear, viewMonth, 1).getDay();
    return (jsDay + 6) % 7;
  }, [viewYear, viewMonth]);

  const changeMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
    setSelectedIso(formatIsoDate(nextDate));
  };

  const resetToToday = () => {
    const t = parseIsoDate(todayIso);
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    setSelectedIso(todayIso);
  };

  const isSelectedFuture = selectedIso > todayIso;
  const scheduledForSelected = useMemo(
    () => getScheduledHabitsForDate(habits, selectedIso),
    [habits, selectedIso]
  );

  const selectedDoneCount = useMemo(() => {
    if (isSelectedFuture) return 0;
    return scheduledForSelected.filter((h) =>
      isHabitCompletedOnDate(h.id, selectedIso, logs)
    ).length;
  }, [isSelectedFuture, scheduledForSelected, selectedIso, logs]);

  const selectedRate =
    scheduledForSelected.length > 0 && !isSelectedFuture
      ? Math.round((selectedDoneCount / scheduledForSelected.length) * 100)
      : 0;

  return (
    <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Calendar
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Inspect your monthly consistency and daily habit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-label-md text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-primary" />
            All Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-lavender-tint border border-primary" />
            Partial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-surface-container-high" />
            Inactive / Upcoming
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar Card */}
        <div className="xl:col-span-8 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              {getMonthYearLabel(viewYear, viewMonth)}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="w-9 h-9 rounded-md border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary-ink transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={resetToToday}
                className="px-3 py-1.5 rounded-md border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="w-9 h-9 rounded-md border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary-ink transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center font-label text-label-md text-on-surface-variant pb-1 border-b border-outline-variant">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div
                key={`blank-${i}`}
                className="h-16 sm:h-20 rounded-md bg-surface-container-low/40"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = formatIsoDate(new Date(viewYear, viewMonth, dayNum));
              const isSelected = iso === selectedIso;
              const isFuture = iso > todayIso;
              const scheduled = getScheduledHabitsForDate(habits, iso);
              const doneCount = isFuture
                ? 0
                : scheduled.filter((h) => isHabitCompletedOnDate(h.id, iso, logs)).length;
              const allDone = !isFuture && scheduled.length > 0 && doneCount === scheduled.length;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedIso(iso)}
                  aria-label={formatShortDisplayDate(iso)}
                  aria-pressed={isSelected}
                  className={`h-16 sm:h-20 p-2 rounded-md border flex flex-col items-start justify-between transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/30 bg-soft-lavender/50'
                      : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
                  }`}
                >
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      isSelected ? 'text-primary-ink font-bold' : 'text-on-surface'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {!isFuture && scheduled.length > 0 ? (
                    <span className="w-full flex items-center justify-between">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          allDone
                            ? 'bg-primary'
                            : doneCount > 0
                            ? 'bg-lavender-tint border border-primary'
                            : 'bg-surface-container-high'
                        }`}
                      />
                      <span
                        className={`hidden sm:inline font-mono text-label-sm tabular-nums ${
                          allDone ? 'text-primary-ink' : 'text-on-surface-variant'
                        }`}
                      >
                        {doneCount}/{scheduled.length}
                      </span>
                    </span>
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-surface-container-high" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Summary Panel */}
        <aside className="xl:col-span-4 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-outline-variant">
            <div>
              <p className="text-label-md text-primary-ink font-label">Daily Summary</p>
              <h2 className="font-headline text-headline-sm text-on-surface mt-0.5">
                {formatShortDisplayDate(selectedIso)}
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-soft-lavender text-primary-ink font-mono text-mono-md tabular-nums">
              {selectedDoneCount}/{scheduledForSelected.length}
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-md bg-surface-container-low">
            <span className="text-body-md text-on-surface-variant">Completion Rate</span>
            <span className="font-headline text-headline-sm text-primary-ink tabular-nums">
              {isSelectedFuture ? 'Upcoming' : `${selectedRate}%`}
            </span>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant/60">
            {scheduledForSelected.length === 0 ? (
              <p className="py-4 text-body-sm text-on-surface-variant">
                No habits scheduled for this date.
              </p>
            ) : (
              scheduledForSelected.map((habit) => {
                const isDone = !isSelectedFuture && isHabitCompletedOnDate(habit.id, selectedIso, logs);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    disabled={isSelectedFuture}
                    onClick={() => toggleHabitForDate(habit.id, selectedIso)}
                    className={`w-full flex items-center justify-between py-2.5 text-left transition-colors ${
                      isSelectedFuture
                        ? 'cursor-default opacity-60'
                        : 'hover:bg-surface-container-low/50 px-1.5 -mx-1.5 rounded-sm'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p
                        className={`text-body-md truncate ${
                          isDone ? 'text-on-surface' : 'text-on-surface-variant'
                        }`}
                      >
                        {habit.name}
                      </p>
                      <p className="text-label-sm text-outline">
                        {habit.category} · {isSelectedFuture ? 'Scheduled' : isDone ? 'Completed' : 'Missed'}
                      </p>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        isDone ? 'text-success' : 'text-outline'
                      }`}
                    >
                      {isDone ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      </section>
    </main>
  );
};
