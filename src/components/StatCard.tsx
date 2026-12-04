import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: React.ReactNode;
  icon: string;
  iconBgClass?: string;
  subtitleClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBgClass = 'bg-soft-lavender text-primary-ink',
  subtitleClass = 'text-on-surface-variant',
}) => {
  return (
    <article className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm flex flex-col justify-between gap-3 h-full">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-title text-title-md text-on-surface-variant">
          {title}
        </h2>
        <span className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${iconBgClass}`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </span>
      </header>
      <div className="font-headline text-headline-lg text-on-surface tabular-nums truncate">
        {value}
      </div>
      <div className={`text-body-sm flex items-center gap-1 ${subtitleClass}`}>
        {subtitle}
      </div>
    </article>
  );
};
