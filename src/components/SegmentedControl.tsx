import React from 'react';
import { motion } from 'motion/react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  role?: 'tablist' | 'group';
  className?: string;
  fullWidthOnMobile?: boolean;
  size?: 'sm' | 'md';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  role = 'group',
  className = '',
  fullWidthOnMobile = false,
  size = 'sm',
}: SegmentedControlProps<T>) {
  const heightCls = size === 'md' ? 'min-h-[42px] px-4 py-2 text-xs sm:text-sm' : 'min-h-[38px] sm:min-h-[34px] px-3 sm:px-3.5 py-1.5 text-xs';

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-900/[0.06] dark:bg-white/[0.08] border border-slate-900/[0.06] dark:border-white/[0.1] backdrop-blur-md ${
        fullWidthOnMobile ? 'w-full sm:w-auto' : ''
      } ${className}`}
    >
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role={role === 'tablist' ? 'tab' : undefined}
            aria-selected={role === 'tablist' ? isActive : undefined}
            aria-pressed={role === 'group' ? isActive : undefined}
            onClick={() => onChange(opt.value)}
            className={`relative inline-flex items-center justify-center gap-1.5 font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
              fullWidthOnMobile ? 'flex-1 sm:flex-none' : ''
            } ${heightCls} ${
              isActive
                ? 'text-slate-950 dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }}
                className="absolute inset-0 rounded-lg bg-white/95 dark:bg-slate-800/95 shadow-sm border border-white/90 dark:border-white/15"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
