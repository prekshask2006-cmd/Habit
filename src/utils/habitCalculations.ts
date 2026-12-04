import { Habit, HabitCategory } from '../types/habit';
import {
  addDaysIso,
  formatIsoDate,
  getShortMonthLabel,
  getWeekDatesForIso,
  getWeekdayShort,
  parseIsoDate,
} from './dateHelpers';

export interface HabitStreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalCompletedDays: number;
  recent14Days: { iso: string; scheduled: boolean; completed: boolean }[];
}

export function isHabitScheduledOnDate(habit: Habit, dateIso: string): boolean {
  if (dateIso < habit.createdAt) return false;
  const weekday = getWeekdayShort(dateIso);
  return habit.targetDays.includes(weekday);
}

export function getScheduledHabitsForDate(habits: Habit[], dateIso: string): Habit[] {
  return habits.filter((h) => isHabitScheduledOnDate(h, dateIso));
}

export function isHabitCompletedOnDate(
  habitId: string,
  dateIso: string,
  logs: Record<string, string[]>
): boolean {
  return (logs[dateIso] ?? []).includes(habitId);
}

/**
 * Computes real current streak, longest streak, total completed days, and 14-day history.
 * Rules:
 * - Streak increases when completed on consecutive scheduled days.
 * - Missed scheduled days break the streak.
 * - Non-scheduled weekdays never break a streak.
 * - Current streak accounts for today's completion status:
 *   if today is scheduled and not yet completed, the streak earned up through
 *   the previous scheduled day remains active until the end of today.
 */
export function calculateHabitStreaks(
  habit: Habit,
  logs: Record<string, string[]>,
  todayIso: string
): HabitStreakSummary {
  const startIso = habit.createdAt <= todayIso ? habit.createdAt : todayIso;

  let runningStreak = 0;
  let longestStreak = 0;
  let totalCompletedDays = 0;

  let cursor = startIso;
  // Guard loop with max 3650 iterations (10 years)
  let guard = 0;
  while (cursor <= todayIso && guard < 3650) {
    const scheduled = isHabitScheduledOnDate(habit, cursor);
    const completed = isHabitCompletedOnDate(habit.id, cursor, logs);

    if (completed) {
      totalCompletedDays += 1;
    }

    if (scheduled) {
      if (completed) {
        runningStreak += 1;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else if (cursor < todayIso) {
        runningStreak = 0;
      }
      // If cursor === todayIso and not yet completed, keep runningStreak active
    } else if (completed) {
      // Bonus completion on a non-scheduled day extends current run without penalty if missed
      runningStreak += 1;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    }

    cursor = addDaysIso(cursor, 1);
    guard += 1;
  }

  // Also include any historical logs earlier than createdAt just in case
  // Build 14-day recent history ending on todayIso
  const recent14Days: { iso: string; scheduled: boolean; completed: boolean }[] = [];
  for (let i = 13; i >= 0; i--) {
    const iso = addDaysIso(todayIso, -i);
    recent14Days.push({
      iso,
      scheduled: isHabitScheduledOnDate(habit, iso),
      completed: isHabitCompletedOnDate(habit.id, iso, logs),
    });
  }

  return {
    currentStreak: runningStreak,
    longestStreak,
    totalCompletedDays,
    recent14Days,
  };
}

export interface DashboardMetrics {
  totalHabits: number;
  dailyCount: number;
  otherScheduleCount: number;
  scheduledTodayCount: number;
  completedTodayCount: number;
  remainingTodayCount: number;
  todayCompletionPct: number;
  bestCurrentStreak: number;
  personalBestStreak: number;
  overallCompletionPct: number;
  weeklyDeltaPct: number;
}

export function calculateDashboardMetrics(
  habits: Habit[],
  logs: Record<string, string[]>,
  todayIso: string
): DashboardMetrics {
  const totalHabits = habits.length;
  const dailyCount = habits.filter((h) => h.frequency === 'Daily').length;
  const otherScheduleCount = totalHabits - dailyCount;

  const scheduledToday = getScheduledHabitsForDate(habits, todayIso);
  const scheduledTodayCount = scheduledToday.length;
  const completedTodayCount = scheduledToday.filter((h) =>
    isHabitCompletedOnDate(h.id, todayIso, logs)
  ).length;
  const remainingTodayCount = Math.max(0, scheduledTodayCount - completedTodayCount);
  const todayCompletionPct =
    scheduledTodayCount > 0
      ? Math.round((completedTodayCount / scheduledTodayCount) * 100)
      : 0;

  let bestCurrentStreak = 0;
  let personalBestStreak = 0;
  habits.forEach((h) => {
    const s = calculateHabitStreaks(h, logs, todayIso);
    if (s.currentStreak > bestCurrentStreak) bestCurrentStreak = s.currentStreak;
    if (s.longestStreak > personalBestStreak) personalBestStreak = s.longestStreak;
  });

  // 7-day rolling completion rate & previous 7-day comparison
  const calcWindowRate = (endIso: string, days: number) => {
    let scheduledTotal = 0;
    let completedTotal = 0;
    for (let i = 0; i < days; i++) {
      const iso = addDaysIso(endIso, -i);
      const dayScheduled = getScheduledHabitsForDate(habits, iso);
      scheduledTotal += dayScheduled.length;
      completedTotal += dayScheduled.filter((h) =>
        isHabitCompletedOnDate(h.id, iso, logs)
      ).length;
    }
    return scheduledTotal > 0 ? Math.round((completedTotal / scheduledTotal) * 100) : 0;
  };

  const overallCompletionPct = calcWindowRate(todayIso, 7);
  const priorWeekPct = calcWindowRate(addDaysIso(todayIso, -7), 7);
  const weeklyDeltaPct = overallCompletionPct - priorWeekPct;

  return {
    totalHabits,
    dailyCount,
    otherScheduleCount,
    scheduledTodayCount,
    completedTodayCount,
    remainingTodayCount,
    todayCompletionPct,
    bestCurrentStreak,
    personalBestStreak,
    overallCompletionPct,
    weeklyDeltaPct,
  };
}

export interface AnalyticsSummary {
  overallRate: number;
  priorDelta: number;
  totalCheckins: number;
  bestHabitName: string;
  bestHabitRate: number;
  longestStreak: number;
  longestStreakHabit: string;
  weeklySeries: { day: string; iso: string; rate: number; completed: number; scheduled: number; isToday: boolean; isFuture: boolean }[];
  weeklyAverage: number;
  monthlySeries: { month: string; rate: number }[];
  monthlyGrowth: number;
  categoryPerformance: { category: HabitCategory; rate: number; count: number }[];
  heatmapWeeks: { iso: string; level: number; completed: number; scheduled: number; future: boolean }[][];
}

export function calculateAnalytics(
  habits: Habit[],
  logs: Record<string, string[]>,
  todayIso: string,
  rangeDays: number
): AnalyticsSummary {
  if (habits.length === 0) {
    const weekDates = getWeekDatesForIso(todayIso);
    return {
      overallRate: 0,
      priorDelta: 0,
      totalCheckins: 0,
      bestHabitName: 'No habits yet',
      bestHabitRate: 0,
      longestStreak: 0,
      longestStreakHabit: 'Add a habit to begin',
      weeklySeries: weekDates.map((w) => ({
        day: w.label,
        iso: w.iso,
        rate: 0,
        completed: 0,
        scheduled: 0,
        isToday: w.iso === todayIso,
        isFuture: w.iso > todayIso,
      })),
      weeklyAverage: 0,
      monthlySeries: [],
      monthlyGrowth: 0,
      categoryPerformance: [],
      heatmapWeeks: [],
    };
  }

  // Range metrics & per-habit completion rates
  let totalScheduled = 0;
  let totalCompleted = 0;
  const perHabitScheduled: Record<string, number> = {};
  const perHabitCompleted: Record<string, number> = {};
  habits.forEach((h) => {
    perHabitScheduled[h.id] = 0;
    perHabitCompleted[h.id] = 0;
  });

  for (let i = 0; i < rangeDays; i++) {
    const iso = addDaysIso(todayIso, -i);
    habits.forEach((h) => {
      if (isHabitScheduledOnDate(h, iso)) {
        totalScheduled += 1;
        perHabitScheduled[h.id] += 1;
        if (isHabitCompletedOnDate(h.id, iso, logs)) {
          totalCompleted += 1;
          perHabitCompleted[h.id] += 1;
        }
      }
    });
  }

  const overallRate = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  // Prior period delta
  let priorScheduled = 0;
  let priorCompleted = 0;
  const priorEnd = addDaysIso(todayIso, -rangeDays);
  for (let i = 0; i < rangeDays; i++) {
    const iso = addDaysIso(priorEnd, -i);
    habits.forEach((h) => {
      if (isHabitScheduledOnDate(h, iso)) {
        priorScheduled += 1;
        if (isHabitCompletedOnDate(h.id, iso, logs)) {
          priorCompleted += 1;
        }
      }
    });
  }
  const priorRate = priorScheduled > 0 ? Math.round((priorCompleted / priorScheduled) * 100) : overallRate;
  const priorDelta = overallRate - priorRate;

  // Best-performing habit
  let bestHabit = habits[0];
  let bestRate = -1;
  habits.forEach((h) => {
    const sched = perHabitScheduled[h.id];
    const comp = perHabitCompleted[h.id];
    const r = sched > 0 ? Math.round((comp / sched) * 100) : 0;
    if (r > bestRate) {
      bestRate = r;
      bestHabit = h;
    }
  });

  // Longest streak across all habits
  let longestStreak = 0;
  let longestStreakHabit = habits[0].name;
  habits.forEach((h) => {
    const s = calculateHabitStreaks(h, logs, todayIso);
    if (s.longestStreak >= longestStreak) {
      longestStreak = s.longestStreak;
      longestStreakHabit = h.name;
    }
  });

  // Weekly series
  const weekDates = getWeekDatesForIso(todayIso);
  const weeklySeries = weekDates.map((w) => {
    const isFuture = w.iso > todayIso;
    const isToday = w.iso === todayIso;
    if (isFuture) {
      return {
        day: w.label,
        iso: w.iso,
        rate: 0,
        completed: 0,
        scheduled: 0,
        isToday,
        isFuture,
      };
    }
    const daySched = getScheduledHabitsForDate(habits, w.iso);
    const dayComp = daySched.filter((h) => isHabitCompletedOnDate(h.id, w.iso, logs)).length;
    const rate = daySched.length > 0 ? Math.round((dayComp / daySched.length) * 100) : 0;
    return {
      day: w.label,
      iso: w.iso,
      rate,
      completed: dayComp,
      scheduled: daySched.length,
      isToday,
      isFuture,
    };
  });

  const activeWeekDays = weeklySeries.filter((d) => !d.isFuture && d.scheduled > 0);
  const weeklyAverage =
    activeWeekDays.length > 0
      ? Math.round(activeWeekDays.reduce((s, d) => s + d.rate, 0) / activeWeekDays.length)
      : 0;

  // 6-Month trajectory ending on todayIso's month
  const todayDate = parseIsoDate(todayIso);
  const monthlySeries: { month: string; rate: number }[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const target = new Date(todayDate.getFullYear(), todayDate.getMonth() - offset, 1);
    const year = target.getFullYear();
    const monthIdx = target.getMonth();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    let mSched = 0;
    let mComp = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = formatIsoDate(new Date(year, monthIdx, d));
      if (iso > todayIso) break;
      const daySched = getScheduledHabitsForDate(habits, iso);
      mSched += daySched.length;
      mComp += daySched.filter((h) => isHabitCompletedOnDate(h.id, iso, logs)).length;
    }

    const rate = mSched > 0 ? Math.round((mComp / mSched) * 100) : 0;
    monthlySeries.push({ month: getShortMonthLabel(monthIdx), rate });
  }

  const nonZeroMonths = monthlySeries.filter((m) => m.rate > 0);
  const monthlyGrowth =
    nonZeroMonths.length >= 2
      ? nonZeroMonths[nonZeroMonths.length - 1].rate - nonZeroMonths[0].rate
      : 0;

  // Category breakdown
  const categories = Array.from(new Set(habits.map((h) => h.category)));
  const categoryPerformance = categories
    .map((category) => {
      const catHabits = habits.filter((h) => h.category === category);
      let cSched = 0;
      let cComp = 0;
      catHabits.forEach((h) => {
        cSched += perHabitScheduled[h.id] ?? 0;
        cComp += perHabitCompleted[h.id] ?? 0;
      });
      const rate = cSched > 0 ? Math.round((cComp / cSched) * 100) : 0;
      return { category, rate, count: catHabits.length };
    })
    .sort((a, b) => b.rate - a.rate);

  // 12-week heatmap ending on current week's Sunday
  const currentWeek = getWeekDatesForIso(todayIso);
  const firstMondayOf12Weeks = addDaysIso(currentWeek[0].iso, -11 * 7);
  const heatmapWeeks: { iso: string; level: number; completed: number; scheduled: number; future: boolean }[][] = [];
  for (let w = 0; w < 12; w++) {
    const col: { iso: string; level: number; completed: number; scheduled: number; future: boolean }[] = [];
    for (let d = 0; d < 7; d++) {
      const iso = addDaysIso(firstMondayOf12Weeks, w * 7 + d);
      const future = iso > todayIso;
      if (future) {
        col.push({ iso, level: 0, completed: 0, scheduled: 0, future: true });
      } else {
        const daySched = getScheduledHabitsForDate(habits, iso);
        const dayComp = daySched.filter((h) => isHabitCompletedOnDate(h.id, iso, logs)).length;
        const ratio = daySched.length > 0 ? dayComp / daySched.length : 0;
        let level = 0;
        if (ratio >= 0.9) level = 3;
        else if (ratio >= 0.65) level = 2;
        else if (ratio > 0) level = 1;
        col.push({ iso, level, completed: dayComp, scheduled: daySched.length, future: false });
      }
    }
    heatmapWeeks.push(col);
  }

  return {
    overallRate,
    priorDelta,
    totalCheckins: totalCompleted,
    bestHabitName: bestHabit.name,
    bestHabitRate: Math.max(0, bestRate),
    longestStreak,
    longestStreakHabit,
    weeklySeries,
    weeklyAverage,
    monthlySeries,
    monthlyGrowth,
    categoryPerformance,
    heatmapWeeks,
  };
}
