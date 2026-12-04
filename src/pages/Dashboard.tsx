import React, { useMemo, useState } from 'react';
import { ProgressRing } from '../components/ProgressRing';
import { StatCard } from '../components/StatCard';
import { WeeklyOverview } from '../components/WeeklyOverview';
import { useHabits } from '../context/HabitContext';
import { PageView } from '../types/habit';
import { addDaysIso, formatShortDisplayDate } from '../utils/dateHelpers';
import {
  calculateDashboardMetrics,
  getScheduledHabitsForDate,
  isHabitCompletedOnDate,
} from '../utils/habitCalculations';

interface DashboardProps {
  onOpenAddModal: () => void;
  onNavigate: (page: PageView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenAddModal,
  onNavigate,
}) => {
  const {
    state: { habits, logs },
    todayIso,
    toggleHabitForDate,
    getHabitStats,
  } = useHabits();

  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);
  const isToday = selectedDateIso === todayIso;

  const metrics = useMemo(
    () => calculateDashboardMetrics(habits, logs, todayIso),
    [habits, logs, todayIso]
  );

  const selectedScheduledHabits = useMemo(
    () => getScheduledHabitsForDate(habits, selectedDateIso),
    [habits, selectedDateIso]
  );

  const selectedCompletedCount = useMemo(
    () =>
      selectedScheduledHabits.filter((h) =>
        isHabitCompletedOnDate(h.id, selectedDateIso, logs)
      ).length,
    [selectedScheduledHabits, selectedDateIso, logs]
  );

  const selectedPct =
    selectedScheduledHabits.length > 0
      ? Math.round((selectedCompletedCount / selectedScheduledHabits.length) * 100)
      : 0;

  return (
    <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto flex flex-col gap-8">
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            Your journey to better habits.
          </h1>
          <p className="text-body-md text-on-surface-variant text-pretty">
            Small actions. Remarkable results.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add
          </span>
          <span>Add New Habit</span>
        </button>
      </section>

      {/* Statistics Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <StatCard
          title="Total Habits"
          value={metrics.totalHabits}
          icon="layers"
          subtitle={`${metrics.dailyCount} daily · ${metrics.otherScheduleCount} scheduled`}
        />

        <StatCard
          title="Completed Today"
          value={`${metrics.completedTodayCount}/${metrics.scheduledTodayCount}`}
          icon="check_circle"
          iconBgClass="bg-success-container text-success"
          subtitleClass="text-success"
          subtitle={
            <>
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              <span>{metrics.remainingTodayCount} remaining today</span>
            </>
          }
        />

        <StatCard
          title="Current Streak"
          value={`${metrics.bestCurrentStreak} Days`}
          icon="local_fire_department"
          iconBgClass="bg-warning-container text-warning"
          subtitle={
            <>
              <span className="material-symbols-outlined text-[16px] text-warning">
                workspace_premium
              </span>
              <span>Personal best: {metrics.personalBestStreak} days</span>
            </>
          }
        />

        <StatCard
          title="Completion Rate"
          value={`${metrics.overallCompletionPct}%`}
          icon="trending_up"
          subtitleClass={metrics.weeklyDeltaPct >= 0 ? 'text-success' : 'text-on-surface-variant'}
          subtitle={
            <>
              <span className="material-symbols-outlined text-[16px]">
                {metrics.weeklyDeltaPct >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>
              <span>
                {metrics.weeklyDeltaPct >= 0 ? '+' : ''}
                {metrics.weeklyDeltaPct}% vs prior 7 days
              </span>
            </>
          }
        />
      </section>

      {/* Main Dashboard Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Daily Habits List with Date Switcher */}
        <div className="xl:col-span-8 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                {isToday ? "Today's Habits" : formatShortDisplayDate(selectedDateIso)}
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {isToday
                  ? 'Check off habits as you complete them today.'
                  : 'Reviewing historical completion records.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-md border border-outline-variant bg-surface-container-low p-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedDateIso((d) => addDaysIso(d, -1))}
                  aria-label="Previous day"
                  className="p-1.5 rounded-sm text-on-surface-variant hover:text-primary-ink hover:bg-surface-container-lowest transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDateIso(todayIso)}
                  disabled={isToday}
                  className="px-2.5 py-1 text-label-md font-label text-on-surface disabled:text-primary-ink"
                >
                  Today
                </button>
                <button
                  type="button"
                  disabled={isToday}
                  onClick={() => setSelectedDateIso((d) => addDaysIso(d, 1))}
                  aria-label="Next day"
                  className="p-1.5 rounded-sm text-on-surface-variant hover:text-primary-ink hover:bg-surface-container-lowest transition-colors disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('my-habits')}
                className="font-label text-label-lg text-primary-ink hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span>Manage all</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {habits.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-soft-lavender text-primary-ink flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">add_task</span>
              </div>
              <p className="font-title text-title-md text-on-surface">No habits yet</p>
              <p className="text-body-sm text-on-surface-variant max-w-xs">
                Create your first habit to start tracking daily progress and streaks.
              </p>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="mt-1 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
              >
                Add First Habit
              </button>
            </div>
          ) : selectedScheduledHabits.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-2">
              <p className="font-title text-title-md text-on-surface">
                No habits scheduled for {formatShortDisplayDate(selectedDateIso)}
              </p>
              <p className="text-body-sm text-on-surface-variant">
                Rest days do not break your active habit streaks.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {selectedScheduledHabits.map((habit) => {
                const isDone = isHabitCompletedOnDate(habit.id, selectedDateIso, logs);
                const stats = getHabitStats(habit);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleHabitForDate(habit.id, selectedDateIso)}
                    aria-pressed={isDone}
                    className={`w-full text-left flex items-center justify-between gap-4 p-4 rounded-md border border-outline-variant cursor-pointer hover:border-primary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isDone ? 'bg-surface-container-low/70' : 'bg-surface-container-lowest'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          isDone
                            ? 'bg-soft-lavender text-primary-ink'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {habit.icon}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`font-title text-title-md truncate ${
                            isDone
                              ? 'text-on-surface-variant line-through'
                              : 'text-on-surface'
                          }`}
                        >
                          {habit.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5 text-body-sm text-on-surface-variant">
                          <span>{habit.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{habit.scheduleLabel}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 font-mono text-mono-md tabular-nums ${
                          isDone ? 'text-primary-ink' : 'text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          local_fire_department
                        </span>
                        <span>{stats.currentStreak}d</span>
                      </span>
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                          isDone
                            ? 'bg-primary text-on-primary'
                            : 'border-2 border-outline-variant bg-surface-container-lowest'
                        }`}
                      >
                        {isDone && (
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Daily Progress Ring + Weekly Overview */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          <ProgressRing
            completed={selectedCompletedCount}
            total={selectedScheduledHabits.length}
            percentage={selectedPct}
            label={isToday ? 'Today' : formatShortDisplayDate(selectedDateIso).split(',')[0]}
          />

          <WeeklyOverview
            habits={habits}
            logs={logs}
            todayIso={todayIso}
            onOpenCalendar={() => onNavigate('calendar')}
          />
        </div>
      </section>
    </main>
  );
};
