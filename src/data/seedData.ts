import { Habit, HabitFlowState } from '../types/habit';
import { addDaysIso, getTodayIso, getWeekdayShort, ALL_WEEKDAYS, WORKDAYS } from '../utils/dateHelpers';

export const AVATAR_ASSET_PATH = '/src/assets/images/avatar_alex_1796374057615.jpg';

export function buildSeedHabits(todayIso: string): Habit[] {
  const createdAnchor = addDaysIso(todayIso, -120);
  return [
    {
      id: '1',
      name: 'Morning Workout',
      description: '30 minutes of strength or cardio training before breakfast.',
      category: 'Fitness',
      color: 'violet',
      icon: 'fitness_center',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '07:00',
      createdAt: createdAnchor,
    },
    {
      id: '2',
      name: 'Read 20 Pages',
      description: 'Non-fiction or technical reading without phone distractions.',
      category: 'Learning',
      color: 'indigo',
      icon: 'menu_book',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '20:30',
      createdAt: createdAnchor,
    },
    {
      id: '3',
      name: 'Drink 3L Water',
      description: 'Stay hydrated with 3 liters of water throughout the workday.',
      category: 'Health',
      color: 'teal',
      icon: 'water_drop',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '10:00',
      createdAt: createdAnchor,
    },
    {
      id: '4',
      name: 'Meditation',
      description: '10 minutes of guided breathwork before opening email.',
      category: 'Mindfulness',
      color: 'violet',
      icon: 'self_improvement',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '07:45',
      createdAt: createdAnchor,
    },
    {
      id: '5',
      name: 'Study Programming',
      description: '45 minutes of focused systems design and TypeScript practice.',
      category: 'Productivity',
      color: 'amber',
      icon: 'code',
      frequency: 'Custom',
      targetDays: WORKDAYS,
      scheduleLabel: 'Mon–Fri',
      reminderEnabled: true,
      reminderTime: '18:00',
      createdAt: createdAnchor,
    },
    {
      id: '6',
      name: 'Sleep Before 11 PM',
      description: 'Screens off by 10:30 PM to get a full 8 hours of rest.',
      category: 'Health',
      color: 'slate',
      icon: 'bedtime',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '22:30',
      createdAt: createdAnchor,
    },
    {
      id: '7',
      name: 'Journal 3 Gratitudes',
      description: 'Write down three highlights from the day before bed.',
      category: 'Personal Development',
      color: 'rose',
      icon: 'edit_note',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: true,
      reminderTime: '21:30',
      createdAt: createdAnchor,
    },
    {
      id: '8',
      name: 'Zero Sugar After 6 PM',
      description: 'Avoid added sugars and late snacks in the evening.',
      category: 'Health',
      color: 'green',
      icon: 'nutrition',
      frequency: 'Daily',
      targetDays: ALL_WEEKDAYS,
      scheduleLabel: 'Daily',
      reminderEnabled: false,
      reminderTime: '18:00',
      createdAt: createdAnchor,
    },
  ];
}

/**
 * Generates deterministic 120-day completion logs anchored to todayIso
 * so current/longest streaks, weekly charts, monthly trajectory, and
 * calendar cells are all computed dynamically from real log records.
 */
export function buildSeedLogs(todayIso: string): Record<string, string[]> {
  const logs: Record<string, string[]> = {};

  for (let offset = 120; offset >= 1; offset--) {
    const iso = addDaysIso(todayIso, -offset);
    const weekday = getWeekdayShort(iso);
    const isWorkday = WORKDAYS.includes(weekday);
    const completed: string[] = [];

    // Habit 1: 11-day active run before today + earlier 21-day best streak
    if (offset <= 11 || (offset >= 15 && offset <= 35) || (offset > 38 && offset % 5 !== 0)) {
      completed.push('1');
    }

    // Habit 2: 8-day active run before today
    if (offset <= 8 || (offset >= 11 && offset % 4 !== 0)) {
      completed.push('2');
    }

    // Habit 3: 14-day active run before today (high consistency)
    if (offset <= 14 || offset % 6 !== 0) {
      completed.push('3');
    }

    // Habit 4: 6-day active run before today
    if (offset <= 6 || (offset >= 9 && offset % 3 !== 0)) {
      completed.push('4');
    }

    // Habit 5 (Mon-Fri): consecutive weekdays for last 20 days
    if (isWorkday && (offset <= 20 || offset % 4 !== 0)) {
      completed.push('5');
    }

    // Habit 6: 4-day run before today (not completed yet today)
    if (offset <= 4 || (offset >= 7 && offset % 3 !== 0)) {
      completed.push('6');
    }

    // Habit 7: 6-day run before today (not completed yet today)
    if (offset <= 6 || (offset >= 10 && offset % 4 !== 0)) {
      completed.push('7');
    }

    // Habit 8: 3-day run before today (not completed yet today)
    if (offset <= 3 || (offset >= 6 && offset % 2 === 0)) {
      completed.push('8');
    }

    if (completed.length > 0) {
      logs[iso] = completed;
    }
  }

  // Today: first 5 habits completed, last 3 pending
  logs[todayIso] = ['1', '2', '3', '4', '5'];

  return logs;
}

export function createInitialState(): HabitFlowState {
  const todayIso = getTodayIso();
  return {
    habits: buildSeedHabits(todayIso),
    logs: buildSeedLogs(todayIso),
    profile: {
      fullName: 'Alex Morgan',
      email: 'alex.morgan@habitflow.app',
      plan: 'Pro Plan',
      memberSince: 'January 2025',
      avatarUrl: AVATAR_ASSET_PATH,
    },
    theme: 'light',
    notificationsPrefs: {
      morningSummary: true,
      streakMilestones: true,
      weeklyDigest: false,
    },
    notifications: [
      {
        id: 'n1',
        title: '15-day streak on Drink 3L Water',
        message: 'You reached a 15-day consecutive streak today.',
        time: '2h ago',
        read: false,
        type: 'streak',
      },
      {
        id: 'n2',
        title: 'Evening habits pending',
        message: 'Sleep Before 11 PM, Journal 3 Gratitudes, and Zero Sugar After 6 PM are scheduled for today.',
        time: '30m ago',
        read: false,
        type: 'reminder',
      },
      {
        id: 'n3',
        title: 'Weekly overview updated',
        message: 'Check Analytics to review your category and 6-month consistency trends.',
        time: 'Yesterday',
        read: true,
        type: 'summary',
      },
    ],
  };
}
