import React, { useEffect, useState } from 'react';
import {
  FrequencyType,
  Habit,
  HabitCategory,
  HabitColor,
  HabitIcon,
  Weekday,
} from '../types/habit';
import { ALL_WEEKDAYS, WORKDAYS } from '../utils/dateHelpers';

interface HabitFormProps {
  isOpen: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSave: (
    data: Omit<Habit, 'id' | 'createdAt'>,
    existingId?: string
  ) => void;
}

export const HABIT_CATEGORIES: HabitCategory[] = [
  'Health',
  'Fitness',
  'Learning',
  'Productivity',
  'Personal Development',
  'Mindfulness',
  'Other',
];

const COLOR_SWATCHES: { id: HabitColor; label: string; bgClass: string }[] = [
  { id: 'violet', label: 'Deep Violet', bgClass: 'bg-primary-container' },
  { id: 'green', label: 'Emerald Green', bgClass: 'bg-success' },
  { id: 'amber', label: 'Warm Amber', bgClass: 'bg-warning' },
  { id: 'indigo', label: 'Indigo', bgClass: 'bg-secondary' },
  { id: 'teal', label: 'Teal', bgClass: 'bg-emerald-600' },
  { id: 'rose', label: 'Rose', bgClass: 'bg-error' },
  { id: 'slate', label: 'Slate', bgClass: 'bg-inverse-surface' },
];

const ICONS: { id: HabitIcon; label: string }[] = [
  { id: 'fitness_center', label: 'Fitness' },
  { id: 'menu_book', label: 'Reading' },
  { id: 'water_drop', label: 'Water' },
  { id: 'self_improvement', label: 'Meditation' },
  { id: 'code', label: 'Coding' },
  { id: 'bedtime', label: 'Sleep' },
  { id: 'edit_note', label: 'Journal' },
  { id: 'nutrition', label: 'Nutrition' },
];

const FREQUENCIES: FrequencyType[] = ['Daily', 'Weekly', 'Custom'];

function deriveScheduleLabel(freq: FrequencyType, days: Weekday[]): string {
  if (freq === 'Daily' || days.length === 7) return 'Daily';
  if (
    days.length === 5 &&
    WORKDAYS.every((d) => days.includes(d)) &&
    !days.includes('Sat') &&
    !days.includes('Sun')
  ) {
    return 'Mon–Fri';
  }
  if (days.length === 0) return freq;
  return days.join(', ');
}

export const HabitForm: React.FC<HabitFormProps> = ({
  isOpen,
  editingHabit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Health');
  const [color, setColor] = useState<HabitColor>('violet');
  const [icon, setIcon] = useState<HabitIcon>('fitness_center');
  const [frequency, setFrequency] = useState<FrequencyType>('Daily');
  const [targetDays, setTargetDays] = useState<Weekday[]>(ALL_WEEKDAYS);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('21:30');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description);
      setCategory(editingHabit.category);
      setColor(editingHabit.color);
      setIcon(editingHabit.icon);
      setFrequency(editingHabit.frequency);
      setTargetDays(editingHabit.targetDays);
      setReminderEnabled(editingHabit.reminderEnabled);
      setReminderTime(editingHabit.reminderTime);
    } else {
      setName('');
      setDescription('');
      setCategory('Health');
      setColor('violet');
      setIcon('fitness_center');
      setFrequency('Daily');
      setTargetDays(ALL_WEEKDAYS);
      setReminderEnabled(true);
      setReminderTime('21:30');
    }
  }, [isOpen, editingHabit]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleDay = (day: Weekday) => {
    setTargetDays((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
      if (next.length === 7) setFrequency('Daily');
      else setFrequency('Custom');
      return next;
    });
  };

  const handleFrequencySelect = (nextFreq: FrequencyType) => {
    setFrequency(nextFreq);
    if (nextFreq === 'Daily') {
      setTargetDays(ALL_WEEKDAYS);
    } else if (nextFreq === 'Weekly') {
      setTargetDays(['Mon']);
    } else if (targetDays.length === 7) {
      setTargetDays(WORKDAYS);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a habit name.');
      return;
    }
    if (targetDays.length === 0) {
      setErrorMsg('Select at least one target weekday.');
      return;
    }
    const orderedDays = ALL_WEEKDAYS.filter((d) => targetDays.includes(d));
    const scheduleLabel = deriveScheduleLabel(frequency, orderedDays);

    onSave(
      {
        name: trimmed,
        description: description.trim(),
        category,
        color,
        icon,
        frequency,
        targetDays: orderedDays,
        scheduleLabel,
        reminderEnabled,
        reminderTime,
      },
      editingHabit?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/50 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-heading"
    >
      <div className="w-full max-w-2xl rounded-xl bg-surface-container-lowest border border-outline-variant shadow-xl overflow-hidden my-auto">
        <header className="px-6 py-5 border-b border-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-soft-lavender text-primary-ink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">
                {editingHabit ? 'edit_square' : 'add_task'}
              </span>
            </div>
            <div>
              <h2 id="form-heading" className="font-headline text-headline-md text-on-surface">
                {editingHabit ? 'Edit Habit' : 'Add New Habit'}
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Define your routine, schedule, and daily reminder.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">Habit Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g., Evening Stretch"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what success looks like for this habit..."
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">Color Accent</span>
              <div className="flex items-center flex-wrap gap-2.5 min-h-10">
                {COLOR_SWATCHES.map((sw) => {
                  const selected = color === sw.id;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => setColor(sw.id)}
                      aria-label={sw.label}
                      aria-pressed={selected}
                      className={`w-7 h-7 rounded-full ${sw.bgClass} transition-transform ${
                        selected
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface-container-lowest scale-105'
                          : 'hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">Icon</span>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {ICONS.map((item) => {
                const selected = icon === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIcon(item.id)}
                    aria-label={item.label}
                    aria-pressed={selected}
                    className={`h-11 rounded-md flex items-center justify-center transition-colors ${
                      selected
                        ? 'bg-soft-lavender text-primary-ink border-2 border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:border-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {item.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">Frequency</span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-md bg-surface-container-low border border-outline-variant">
              {FREQUENCIES.map((freq) => {
                const selected = frequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => handleFrequencySelect(freq)}
                    className={`py-2 rounded-sm font-label text-label-lg transition-colors ${
                      selected
                        ? 'bg-surface-container-lowest text-primary-ink shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {freq}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-label-md text-on-surface">Target Days</span>
            <div className="grid grid-cols-7 gap-2">
              {ALL_WEEKDAYS.map((day) => {
                const active = targetDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    aria-pressed={active}
                    className={`py-2 rounded-md font-label text-label-md transition-colors ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            {errorMsg && (
              <span className="text-body-sm text-error">{errorMsg}</span>
            )}
          </div>

          <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px] text-primary-ink">
                alarm
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Daily Reminder
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  Receive a gentle nudge at your preferred time.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="time"
                value={reminderTime}
                disabled={!reminderEnabled}
                onChange={(e) => setReminderTime(e.target.value)}
                aria-label="Reminder time"
                className="px-3 py-1.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface disabled:opacity-50"
              />
              <button
                type="button"
                role="switch"
                aria-checked={reminderEnabled}
                aria-label="Toggle daily reminder"
                onClick={() => setReminderEnabled((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                  reminderEnabled ? 'bg-primary' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface-container-lowest shadow-sm transition-transform duration-150 ${
                    reminderEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <footer className="pt-4 border-t border-outline-variant flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-container transition-colors"
            >
              {editingHabit ? 'Update Habit' : 'Save Habit'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
