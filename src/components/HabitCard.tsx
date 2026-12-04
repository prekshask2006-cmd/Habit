import React from 'react';
import { Habit, HabitColor } from '../types/habit';
import { HabitStreakSummary } from '../utils/habitCalculations';

interface HabitCardProps {
  habit: Habit;
  isCompletedToday: boolean;
  stats: HabitStreakSummary;
  onToggleToday: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const COLOR_ICON_CLASSES: Record<HabitColor, string> = {
  violet: 'bg-soft-lavender text-primary-ink',
  green: 'bg-success-container text-success',
  amber: 'bg-warning-container text-warning',
  indigo: 'bg-secondary-container text-on-secondary-container',
  rose: 'bg-error-container text-error',
  teal: 'bg-success-container text-success',
  slate: 'bg-surface-container text-on-surface-variant',
};

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  isCompletedToday,
  stats,
  onToggleToday,
  onEdit,
  onDelete,
}) => {
  const iconTone = isCompletedToday
    ? COLOR_ICON_CLASSES[habit.color]
    : 'bg-surface-container text-on-surface-variant';

  return (
    <article className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-col gap-3">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 transition-colors ${iconTone}`}>
              <span className="material-symbols-outlined text-[22px]">{habit.icon}</span>
            </span>
            <div className="min-w-0">
              <h2 className="font-title text-title-md text-on-surface truncate">
                {habit.name}
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {habit.category} · {habit.scheduleLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleToday}
            aria-label={isCompletedToday ? `Undo ${habit.name} completion` : `Mark ${habit.name} as done`}
            className={`px-3 py-1 rounded-md font-label text-label-sm transition-colors shrink-0 ${
              isCompletedToday
                ? 'bg-success-container text-on-success-container hover:opacity-90'
                : 'bg-soft-lavender text-primary-ink hover:bg-lavender-tint'
            }`}
          >
            {isCompletedToday ? 'Done' : 'Pending'}
          </button>
        </header>

        <p className="text-body-md text-on-surface-variant">
          {habit.description || 'No description provided.'}
        </p>

        {/* 14-day Completion History Strip */}
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
            <span>Last 14 days</span>
            <span className="font-mono tabular-nums">
              {stats.totalCompletedDays} total days
            </span>
          </div>
          <div className="grid grid-cols-14 gap-1" aria-label="14-day completion history">
            {stats.recent14Days.map((day) => (
              <span
                key={day.iso}
                title={`${day.iso}: ${
                  day.completed
                    ? 'Completed'
                    : day.scheduled
                    ? 'Missed / Pending'
                    : 'Not scheduled'
                }`}
                className={`h-2 rounded-sm ${
                  day.completed
                    ? 'bg-primary'
                    : day.scheduled
                    ? 'bg-surface-container-high'
                    : 'bg-surface-container-low border border-outline-variant/60'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <footer className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`font-mono text-mono-md tabular-nums flex items-center gap-1 ${
              isCompletedToday ? 'text-primary-ink' : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              local_fire_department
            </span>
            <span>{stats.currentStreak}d</span>
          </span>
          <span className="text-body-sm text-on-surface-variant font-mono tabular-nums">
            Best {stats.longestStreak}d
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${habit.name}`}
            className="p-2 rounded-sm text-on-surface-variant hover:bg-surface-container-low hover:text-primary-ink transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${habit.name}`}
            className="p-2 rounded-sm text-on-surface-variant hover:bg-error-container hover:text-error transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </footer>
    </article>
  );
};
