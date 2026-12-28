import React from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';

interface MacWindowProps {
  title: string;
  titleIcon?: React.ReactNode;
  subtitle?: string;
  onClose?: () => void;
  closeLabel?: string;
  onMinimize?: () => void;
  minimizeLabel?: string;
  onToggleExpand?: () => void;
  isExpanded?: boolean;
  expandLabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  titleBarClassName?: string;
  bodyClassName?: string;
  ariaLabelledBy?: string;
}

export const MacWindow: React.FC<MacWindowProps> = ({
  title,
  titleIcon,
  subtitle,
  onClose,
  closeLabel = 'بستن پنجره',
  onMinimize,
  minimizeLabel = 'کوچک‌کردن پنجره',
  onToggleExpand,
  isExpanded = false,
  expandLabel,
  headerRight,
  children,
  className = '',
  titleBarClassName = '',
  bodyClassName = '',
  ariaLabelledBy,
}) => {
  const hasTrafficLights = Boolean(onClose || onMinimize || onToggleExpand);

  return (
    <div
      className={`glass-window rounded-[22px] overflow-hidden flex flex-col ${className}`}
    >
      {/* Window Title Bar */}
      <div
        className={`relative px-4 sm:px-5 h-12 flex items-center justify-between gap-3 border-b border-slate-900/[0.07] dark:border-white/[0.1] bg-white/45 dark:bg-slate-900/45 shrink-0 select-none ${titleBarClassName}`}
      >
        {/* Right side (RTL start): Traffic light controls (only shown when wired!) */}
        <div className="flex items-center gap-2 shrink-0 min-w-[52px]">
          {hasTrafficLights && (
            <div className="flex items-center gap-2 group" role="group" aria-label="کنترل‌های پنجره">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  title={closeLabel}
                  className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] border border-[#E0443E]/70 inline-flex items-center justify-center text-[#5c0d0a] cursor-pointer transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5F57]"
                >
                  <X className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity stroke-[2.6]" />
                </button>
              )}
              {onMinimize && (
                <button
                  type="button"
                  onClick={onMinimize}
                  aria-label={minimizeLabel}
                  title={minimizeLabel}
                  className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] border border-[#D89E24]/70 inline-flex items-center justify-center text-[#613f00] cursor-pointer transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEBC2E]"
                >
                  <Minus className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity stroke-[2.8]" />
                </button>
              )}
              {onToggleExpand && (
                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label={expandLabel ?? (isExpanded ? 'بازگشت به اندازه عادی' : 'بزرگ‌نمایی پنجره')}
                  title={expandLabel ?? (isExpanded ? 'بازگشت به اندازه عادی' : 'بزرگ‌نمایی پنجره')}
                  className="w-3.5 h-3.5 rounded-full bg-[#28C840] border border-[#1AAB29]/70 inline-flex items-center justify-center text-[#0b4b14] cursor-pointer transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28C840]"
                >
                  {isExpanded ? (
                    <Minimize2 className="w-2 h-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity stroke-[2.6]" />
                  ) : (
                    <Maximize2 className="w-2 h-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity stroke-[2.6]" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Center Title */}
        <div className="min-w-0 flex-1 text-center">
          <div
            id={ariaLabelledBy}
            className="inline-flex items-center justify-center gap-2 max-w-full text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-slate-100"
          >
            {titleIcon}
            <span className="truncate">{title}</span>
          </div>
          {subtitle && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              {subtitle}
            </div>
          )}
        </div>

        {/* Left side (RTL end): optional compact control */}
        <div className="flex items-center justify-end gap-1.5 shrink-0 min-w-[52px]">
          {headerRight}
        </div>
      </div>

      {/* Window Content */}
      <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
    </div>
  );
};
