export type PageView = 'dashboard' | 'my-habits' | 'analytics' | 'calendar' | 'settings';

export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Productivity'
  | 'Personal Development'
  | 'Mindfulness'
  | 'Other';

export type HabitColor = 'violet' | 'green' | 'amber' | 'indigo' | 'rose' | 'teal' | 'slate';

export type HabitIcon =
  | 'fitness_center'
  | 'menu_book'
  | 'water_drop'
  | 'self_improvement'
  | 'code'
  | 'bedtime'
  | 'edit_note'
  | 'nutrition';

export type FrequencyType = 'Daily' | 'Weekly' | 'Custom';

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  color: HabitColor;
  icon: HabitIcon;
  frequency: FrequencyType;
  targetDays: Weekday[];
  scheduleLabel: string;
  reminderEnabled: boolean;
  reminderTime: string;
  createdAt: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  plan: string;
  memberSince: string;
  avatarUrl: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface NotificationPreferences {
  morningSummary: boolean;
  streakMilestones: boolean;
  weeklyDigest: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'streak' | 'reminder' | 'summary';
}

export interface HabitFlowState {
  habits: Habit[];
  /** Map of ISO date (YYYY-MM-DD) -> deduplicated array of completed habit IDs */
  logs: Record<string, string[]>;
  profile: UserProfile;
  theme: ThemePreference;
  notificationsPrefs: NotificationPreferences;
  notifications: AppNotification[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
