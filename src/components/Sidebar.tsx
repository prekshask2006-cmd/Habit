import React from 'react';
import { useHabits } from '../context/HabitContext';
import { PageView } from '../types/habit';
import { UserAvatar } from './UserAvatar';

interface SidebarProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: PageView; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'my-habits', label: 'My Habits', icon: 'checklist' },
  { id: 'analytics', label: 'Analytics', icon: 'bar_chart' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    state: { profile },
  } = useHabits();

  const handleSelect = (page: PageView) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Persistent Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface-container-lowest border-r border-outline-variant justify-between">
        <div className="p-6 flex flex-col gap-8">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <div className="w-9 h-9 rounded-md bg-primary-container flex items-center justify-center shadow-sm shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 13.5C6.5 13.5 7.5 17 10 17C12.5 17 14 7 16.5 7C18.5 7 19.5 11 20.5 11"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-headline text-headline-sm text-on-surface tracking-tight whitespace-nowrap">
              HabitFlow
            </span>
          </button>

          <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-soft-lavender text-primary-ink'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'icon-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className={`w-full flex items-center gap-3 p-2 rounded-md transition-colors duration-150 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activePage === 'settings'
                ? 'bg-surface-container-low'
                : 'hover:bg-surface-container-low'
            }`}
          >
            <UserAvatar src={profile.avatarUrl} name={profile.fullName} sizeClass="w-9 h-9" />
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-lg text-on-surface truncate">
                {profile.fullName}
              </p>
              <p className="text-body-sm text-on-surface-variant truncate">
                {profile.plan}
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-[18px] ${
                activePage === 'settings' ? 'text-primary-ink' : 'text-outline'
              }`}
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-full min-h-screen bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-6 z-10">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-primary-container flex items-center justify-center">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M4 13.5C6.5 13.5 7.5 17 10 17C12.5 17 14 7 16.5 7C18.5 7 19.5 11 20.5 11"
                        stroke="#FFFFFF"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span className="font-headline text-headline-sm text-on-surface">
                    HabitFlow
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close menu"
                  className="p-1.5 rounded-sm text-on-surface-variant hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
              <nav className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-soft-lavender text-primary-ink'
                          : 'text-on-surface-variant hover:bg-surface-container-low'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          isActive ? 'icon-filled' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={() => handleSelect('settings')}
              className="pt-4 border-t border-outline-variant flex items-center gap-3 text-left"
            >
              <UserAvatar src={profile.avatarUrl} name={profile.fullName} sizeClass="w-9 h-9" />
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-surface truncate">
                  {profile.fullName}
                </p>
                <p className="text-body-sm text-on-surface-variant truncate">
                  {profile.plan}
                </p>
              </div>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
