import React from 'react';

interface ProgressRingProps {
  completed: number;
  total: number;
  percentage: number;
  label?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  completed,
  total,
  percentage,
  label = 'Today',
}) => {
  const circumference = 414.69;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-6 flex flex-col items-center text-center gap-5">
      <div className="w-full flex items-center justify-between">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Daily Progress
        </h2>
        <span className="text-label-md text-primary-ink font-label">{label}</span>
      </div>

      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
          <circle
            cx="80"
            cy="80"
            r="66"
            fill="none"
            stroke="var(--hf-lavender-tint)"
            strokeWidth="14"
          />
          <circle
            cx="80"
            cy="80"
            r="66"
            fill="none"
            stroke="var(--hf-primary-container)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset.toFixed(2)}
            style={{ transition: 'stroke-dashoffset 220ms ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {percentage}%
          </span>
          <span className="text-body-sm text-on-surface-variant">Completed</span>
        </div>
      </div>

      <div className="w-full pt-4 border-t border-outline-variant flex items-center justify-between">
        <span className="text-body-md text-on-surface-variant">Habits completed</span>
        <span className="font-title text-title-md text-on-surface tabular-nums">
          {completed} of {total}
        </span>
      </div>
    </section>
  );
};
