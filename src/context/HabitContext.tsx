import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialState } from '../data/seedData';
import {
  AppNotification,
  Habit,
  HabitFlowState,
  NotificationPreferences,
  ThemePreference,
  ToastMessage,
  UserProfile,
} from '../types/habit';
import { getTodayIso } from '../utils/dateHelpers';
import { calculateHabitStreaks, HabitStreakSummary } from '../utils/habitCalculations';
import { loadAppState, parseBackupJson, saveAppState } from '../utils/storage';

interface HabitContextValue {
  state: HabitFlowState;
  todayIso: string;
  todayCompletedIds: string[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastMessage['type'], text: string) => void;
  toggleHabitForDate: (habitId: string, dateIso?: string) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (id: string, updates: Omit<Habit, 'id' | 'createdAt'>) => void;
  deleteHabit: (id: string) => void;
  updateProfile: (profile: Pick<UserProfile, 'fullName' | 'email'>) => void;
  setTheme: (theme: ThemePreference) => void;
  updateNotificationPrefs: (prefs: Partial<NotificationPreferences>) => void;
  markAllNotificationsRead: () => void;
  clearNotification: (id: string) => void;
  exportDataJson: () => string;
  importDataJson: (raw: string) => { ok: boolean; error?: string };
  resetAllData: (mode: 'seed' | 'empty') => void;
  getHabitStats: (habit: Habit) => HabitStreakSummary;
}

const HabitContext = createContext<HabitContextValue | null>(null);

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HabitFlowState>(loadAppState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const todayIso = getTodayIso();

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      if (state.theme === 'dark') {
        root.classList.add('dark');
      } else if (state.theme === 'light') {
        root.classList.remove('dark');
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.toggle('dark', prefersDark);
      }
    };

    applyTheme();
    if (state.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [state.theme]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const todayCompletedIds = useMemo(
    () => state.logs[todayIso] ?? [],
    [state.logs, todayIso]
  );

  const toggleHabitForDate = (habitId: string, dateIso: string = todayIso) => {
    setState((prev) => {
      const existing = prev.logs[dateIso] ?? [];
      const isDone = existing.includes(habitId);
      const updated = isDone
        ? existing.filter((id) => id !== habitId)
        : Array.from(new Set([...existing, habitId]));

      const nextLogs = { ...prev.logs };
      if (updated.length > 0) {
        nextLogs[dateIso] = updated;
      } else {
        delete nextLogs[dateIso];
      }

      return {
        ...prev,
        logs: nextLogs,
      };
    });
  };

  const addHabit = (habitInput: Omit<Habit, 'id' | 'createdAt'>) => {
    const newId = `h-${Date.now()}`;
    const newHabit: Habit = {
      ...habitInput,
      id: newId,
      createdAt: todayIso,
    };
    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }));
    pushToast('success', `Added "${newHabit.name}".`);
  };

  const updateHabit = (id: string, updates: Omit<Habit, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
    pushToast('success', `Updated "${updates.name}".`);
  };

  const deleteHabit = (id: string) => {
    const target = state.habits.find((h) => h.id === id);
    setState((prev) => {
      const cleanedLogs: Record<string, string[]> = {};
      for (const [date, ids] of Object.entries(prev.logs)) {
        const filtered = ids.filter((hid) => hid !== id);
        if (filtered.length > 0) {
          cleanedLogs[date] = filtered;
        }
      }
      return {
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        logs: cleanedLogs,
      };
    });
    if (target) {
      pushToast('info', `Deleted "${target.name}".`);
    }
  };

  const updateProfile = (profile: Pick<UserProfile, 'fullName' | 'email'>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        fullName: profile.fullName.trim() || prev.profile.fullName,
        email: profile.email.trim() || prev.profile.email,
      },
    }));
    pushToast('success', 'Profile saved.');
  };

  const setTheme = (theme: ThemePreference) => {
    setState((prev) => ({ ...prev, theme }));
  };

  const updateNotificationPrefs = (prefs: Partial<NotificationPreferences>) => {
    setState((prev) => ({
      ...prev,
      notificationsPrefs: {
        ...prev.notificationsPrefs,
        ...prefs,
      },
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const clearNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n: AppNotification) => n.id !== id),
    }));
  };

  const exportDataJson = () => JSON.stringify(state, null, 2);

  const importDataJson = (raw: string): { ok: boolean; error?: string } => {
    const parsed = parseBackupJson(raw);
    if (!parsed.ok || !parsed.state) {
      pushToast('error', parsed.error || 'Import failed.');
      return { ok: false, error: parsed.error };
    }
    setState(parsed.state);
    pushToast('success', 'Backup restored successfully.');
    return { ok: true };
  };

  const resetAllData = (mode: 'seed' | 'empty') => {
    if (mode === 'seed') {
      setState(createInitialState());
      pushToast('info', 'Sample habit data restored.');
    } else {
      setState((prev) => ({
        ...prev,
        habits: [],
        logs: {},
        notifications: [],
      }));
      pushToast('info', 'All habit data cleared.');
    }
  };

  const getHabitStats = (habit: Habit): HabitStreakSummary =>
    calculateHabitStreaks(habit, state.logs, todayIso);

  return (
    <HabitContext.Provider
      value={{
        state,
        todayIso,
        todayCompletedIds,
        toasts,
        dismissToast,
        pushToast,
        toggleHabitForDate,
        addHabit,
        updateHabit,
        deleteHabit,
        updateProfile,
        setTheme,
        updateNotificationPrefs,
        markAllNotificationsRead,
        clearNotification,
        exportDataJson,
        importDataJson,
        resetAllData,
        getHabitStats,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export function useHabits(): HabitContextValue {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabits must be used inside HabitProvider');
  return ctx;
}
