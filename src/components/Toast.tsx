import React from 'react';
import { useHabits } from '../context/HabitContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useHabits();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const iconName =
          toast.type === 'success'
            ? 'check_circle'
            : toast.type === 'error'
            ? 'error'
            : 'info';
        const tone =
          toast.type === 'success'
            ? 'border-success/40 text-success'
            : toast.type === 'error'
            ? 'border-error/40 text-error'
            : 'border-primary/40 text-primary-ink';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-surface-container-lowest border shadow-lg ${tone}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-[18px] shrink-0">
                {iconName}
              </span>
              <span className="text-body-md text-on-surface truncate">
                {toast.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-sm text-outline hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
