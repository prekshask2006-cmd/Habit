import React, { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { UserAvatar } from '../components/UserAvatar';
import { useHabits } from '../context/HabitContext';
import { ThemePreference } from '../types/habit';

export const Settings: React.FC = () => {
  const {
    state: { profile, theme, notificationsPrefs },
    todayIso,
    updateProfile,
    setTheme,
    updateNotificationPrefs,
    exportDataJson,
    importDataJson,
    resetAllData,
    pushToast,
  } = useHabits();

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [nameError, setNameError] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setEmail(profile.email);
  }, [profile.fullName, profile.email]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setNameError('Full name is required.');
      return;
    }
    setNameError(null);
    updateProfile({ fullName, email });
  };

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habitflow-backup-${todayIso}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast('success', 'HabitFlow backup exported as JSON.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importDataJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const themeOptions: { id: ThemePreference; title: string; subtitle: string }[] = [
    {
      id: 'light',
      title: 'Light Mode',
      subtitle: 'Soft off-white canvas with crisp cards',
    },
    {
      id: 'dark',
      title: 'Dark Mode',
      subtitle: 'Low-glare deep slate surfaces',
    },
    {
      id: 'system',
      title: 'System Default',
      subtitle: 'Sync automatically with OS theme',
    },
  ];

  const notifItems: {
    key: keyof typeof notificationsPrefs;
    title: string;
    description: string;
  }[] = [
    {
      key: 'morningSummary',
      title: 'Morning Summary Email',
      description: 'Receive your daily habit checklist at 7:00 AM.',
    },
    {
      key: 'streakMilestones',
      title: 'Streak Milestone Alerts',
      description: 'Celebrate 7, 14, and 30-day habit streaks.',
    },
    {
      key: 'weeklyDigest',
      title: 'Weekly Progress Digest',
      description: 'Sunday evening summary of your weekly completion rate.',
    },
  ];

  return (
    <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-4xl w-full mx-auto flex flex-col gap-6">
      <section className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Settings
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Manage your profile, workspace preferences, notifications, and data.
        </p>
      </section>

      {/* Profile Information */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Profile Information
          </h2>
          <span className="text-label-md text-primary-ink font-label">
            Pro Member
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <UserAvatar src={profile.avatarUrl} name={profile.fullName} sizeClass="w-16 h-16" />
          <div className="flex flex-col gap-1">
            <p className="font-title text-title-md text-on-surface">{profile.fullName}</p>
            <p className="text-body-sm text-on-surface-variant">
              Member since {profile.memberSince}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (nameError) setNameError(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {nameError && <span className="text-body-sm text-error">{nameError}</span>}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            Save Profile
          </button>
        </div>
      </form>

      {/* Theme Preferences */}
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Theme Preferences
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themeOptions.map((opt) => {
            const isActive = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                aria-pressed={isActive}
                className={`p-4 rounded-md flex items-center justify-between gap-3 text-left transition-colors ${
                  isActive
                    ? 'border-2 border-primary bg-soft-lavender/40'
                    : 'border border-outline-variant bg-surface-container-low/50 hover:border-primary'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-surface">{opt.title}</p>
                  <p className="text-body-sm text-on-surface-variant">{opt.subtitle}</p>
                </div>
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${
                    isActive ? 'text-primary-ink' : 'text-outline'
                  }`}
                >
                  {isActive ? 'check_circle' : 'radio_button_unchecked'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Notification Preferences
        </h2>

        <div className="flex flex-col gap-3">
          {notifItems.map((item) => {
            const enabled = notificationsPrefs[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 p-4 rounded-md bg-surface-container-low/60 border border-outline-variant"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-title-md text-on-surface">{item.title}</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {item.description}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => updateNotificationPrefs({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                    enabled ? 'bg-primary' : 'bg-surface-container-highest'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-surface-container-lowest shadow-sm transition-transform duration-150 ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Data Management
          </h2>
          <p className="text-body-sm text-on-surface-variant mt-0.5">
            Back up your habit history as JSON or restore from an existing archive.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors whitespace-nowrap"
          >
            Import Backup
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-md bg-soft-lavender text-primary-ink font-label text-label-lg hover:bg-lavender-tint transition-colors whitespace-nowrap"
          >
            Export Data
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-lg bg-surface-container-lowest border border-error/40 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-error">
            Reset Application Data
          </h2>
          <p className="text-body-sm text-on-surface-variant mt-0.5">
            Restore sample habits or permanently clear all habits, streaks, and completion logs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetModalOpen(true)}
          className="px-4 py-2.5 rounded-md bg-error text-on-error font-label text-label-lg hover:opacity-90 shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          Reset Data
        </button>
      </section>

      <ConfirmDialog
        isOpen={resetModalOpen}
        title="Reset Application Data"
        description="Choose whether to restore the default sample habits or permanently clear all habits and completion logs."
        confirmLabel="Clear All"
        secondaryLabel="Restore Sample"
        destructive
        onCancel={() => setResetModalOpen(false)}
        onSecondary={() => {
          resetAllData('seed');
          setResetModalOpen(false);
        }}
        onConfirm={() => {
          resetAllData('empty');
          setResetModalOpen(false);
        }}
      />
    </main>
  );
};
