import React, { useEffect, useRef, useState } from 'react';
import { useHabits } from '../context/HabitContext';
import { PageView } from '../types/habit';
import { formatFullDisplayDate, getGreetingByTime } from '../utils/dateHelpers';
import { UserAvatar } from './UserAvatar';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onNavigate: (page: PageView) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onNavigate,
}) => {
  const {
    state: { profile, notifications },
    todayIso,
    markAllNotificationsRead,
    clearNotification,
  } = useHabits();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const firstName = profile.fullName.split(' ')[0] || 'Alex';
  const greeting = getGreetingByTime();
  const displayDate = formatFullDisplayDate(todayIso);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-sm border-b border-outline-variant px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-variant text-on-surface hover:bg-surface-container-low shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>
        <div className="min-w-0">
          <p className="font-title text-title-md text-on-surface truncate">
            {greeting}, {firstName}!
          </p>
          <p className="text-body-sm text-on-surface-variant truncate">
            {displayDate}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((o) => !o)}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-soft-lavender hover:text-primary-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary-container"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-lg z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between gap-2">
                <span className="font-headline text-title-md text-on-surface">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-label-md text-primary-ink hover:underline whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-body-sm text-on-surface-variant">
                    You are all caught up.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 flex items-start justify-between gap-3 ${
                        n.read ? 'bg-surface-container-lowest' : 'bg-soft-lavender/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-label text-label-md text-on-surface">
                          {n.title}
                        </p>
                        <p className="text-body-sm text-on-surface-variant mt-0.5">
                          {n.message}
                        </p>
                        <p className="text-label-sm text-outline mt-1">{n.time}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => clearNotification(n.id)}
                        aria-label={`Dismiss ${n.title}`}
                        className="p-1 rounded-sm text-outline hover:text-on-surface hover:bg-surface-container-low shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-label="Open profile settings"
          className="flex items-center gap-2.5 pl-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <UserAvatar src={profile.avatarUrl} name={profile.fullName} sizeClass="w-10 h-10" />
        </button>
      </div>
    </header>
  );
};
