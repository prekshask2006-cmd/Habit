import { createInitialState } from '../data/seedData';
import { Habit, HabitCategory, HabitColor, HabitFlowState, HabitIcon } from '../types/habit';
import { ALL_WEEKDAYS, getTodayIso } from './dateHelpers';

const STORAGE_KEY = 'habitflow_workspace_state_v2';

const VALID_CATEGORIES: HabitCategory[] = [
  'Health',
  'Fitness',
  'Learning',
  'Productivity',
  'Personal Development',
  'Mindfulness',
  'Other',
];

const VALID_COLORS: HabitColor[] = [
  'violet',
  'green',
  'amber',
  'indigo',
  'rose',
  'teal',
  'slate',
];

const VALID_ICONS: HabitIcon[] = [
  'fitness_center',
  'menu_book',
  'water_drop',
  'self_improvement',
  'code',
  'bedtime',
  'edit_note',
  'nutrition',
];

function sanitizeHabit(raw: unknown): Habit | null {
  if (!raw || typeof raw !== 'object') return null;
  const h = raw as Partial<Habit>;
  if (!h.id || !h.name || typeof h.name !== 'string') return null;

  const category: HabitCategory = VALID_CATEGORIES.includes(h.category as HabitCategory)
    ? (h.category as HabitCategory)
    : 'Other';
  const color: HabitColor = VALID_COLORS.includes(h.color as HabitColor)
    ? (h.color as HabitColor)
    : 'violet';
  const icon: HabitIcon = VALID_ICONS.includes(h.icon as HabitIcon)
    ? (h.icon as HabitIcon)
    : 'fitness_center';

  const targetDays =
    Array.isArray(h.targetDays) && h.targetDays.length > 0
      ? h.targetDays.filter((d) => ALL_WEEKDAYS.includes(d))
      : ALL_WEEKDAYS;

  return {
    id: String(h.id),
    name: h.name.trim(),
    description: typeof h.description === 'string' ? h.description : '',
    category,
    color,
    icon,
    frequency:
      h.frequency === 'Daily' || h.frequency === 'Weekly' || h.frequency === 'Custom'
        ? h.frequency
        : 'Daily',
    targetDays: targetDays.length > 0 ? targetDays : ALL_WEEKDAYS,
    scheduleLabel: typeof h.scheduleLabel === 'string' ? h.scheduleLabel : 'Daily',
    reminderEnabled: Boolean(h.reminderEnabled),
    reminderTime: typeof h.reminderTime === 'string' ? h.reminderTime : '21:00',
    createdAt: typeof h.createdAt === 'string' ? h.createdAt : getTodayIso(),
  };
}

function sanitizeLogs(
  rawLogs: unknown,
  validHabitIds: Set<string>
): Record<string, string[]> {
  if (!rawLogs || typeof rawLogs !== 'object') return {};
  const cleaned: Record<string, string[]> = {};
  for (const [dateIso, ids] of Object.entries(rawLogs as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso) || !Array.isArray(ids)) continue;
    const deduped = Array.from(
      new Set(
        ids
          .map((id) => String(id))
          .filter((id) => validHabitIds.has(id))
      )
    );
    if (deduped.length > 0) {
      cleaned[dateIso] = deduped;
    }
  }
  return cleaned;
}

export function loadAppState(): HabitFlowState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HabitFlowState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const habits = Array.isArray(parsed.habits)
      ? parsed.habits.map(sanitizeHabit).filter((h): h is Habit => h !== null)
      : fallback.habits;

    const validIds = new Set(habits.map((h) => h.id));
    const logs =
      parsed.logs && typeof parsed.logs === 'object'
        ? sanitizeLogs(parsed.logs, validIds)
        : fallback.logs;

    return {
      habits,
      logs,
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      theme:
        parsed.theme === 'dark' || parsed.theme === 'light' || parsed.theme === 'system'
          ? parsed.theme
          : fallback.theme,
      notificationsPrefs: parsed.notificationsPrefs
        ? { ...fallback.notificationsPrefs, ...parsed.notificationsPrefs }
        : fallback.notificationsPrefs,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: HabitFlowState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function parseBackupJson(raw: string): {
  ok: boolean;
  state?: HabitFlowState;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<HabitFlowState>;
    if (!parsed || !Array.isArray(parsed.habits) || !parsed.logs || typeof parsed.logs !== 'object') {
      return { ok: false, error: 'Invalid HabitFlow backup file structure.' };
    }
    const fallback = createInitialState();
    const habits = parsed.habits.map(sanitizeHabit).filter((h): h is Habit => h !== null);
    const validIds = new Set(habits.map((h) => h.id));
    const logs = sanitizeLogs(parsed.logs, validIds);

    return {
      ok: true,
      state: {
        habits,
        logs,
        profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
        theme:
          parsed.theme === 'dark' || parsed.theme === 'light' || parsed.theme === 'system'
            ? parsed.theme
            : fallback.theme,
        notificationsPrefs: parsed.notificationsPrefs
          ? { ...fallback.notificationsPrefs, ...parsed.notificationsPrefs }
          : fallback.notificationsPrefs,
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : fallback.notifications,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}
