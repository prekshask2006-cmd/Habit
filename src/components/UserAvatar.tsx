import React, { useState } from 'react';

interface UserAvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-9 h-9',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'HF';

  if (failed || !src) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-full bg-soft-lavender text-primary-ink border border-outline-variant flex items-center justify-center font-headline text-label-md shrink-0 select-none`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-outline-variant shrink-0 bg-surface-container-low`}
    />
  );
};
