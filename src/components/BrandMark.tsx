import React, { useState } from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md' }) => {
  const [imgError, setImgError] = useState(false);
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${dim} rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0`}
      >
        {!imgError ? (
          <img
            src="/assets/ustoz-logo-emblem.jpg"
            alt="Ustoz AI logo"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <svg viewBox="0 0 36 36" className="w-6 h-6 text-white" fill="none" aria-hidden="true">
            <path d="M18 6L5 12L18 18L31 12L18 6Z" fill="currentColor" />
            <path
              d="M6 25C10 23 14 23 18 26C22 23 26 23 30 25"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
      <span className="font-display font-bold tracking-tight text-lg text-zinc-950 dark:text-white">
        Ustoz <span className="text-blue-600 dark:text-blue-400">AI</span>
      </span>
    </span>
  );
};
