import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, Moon, Search, Sun } from 'lucide-react';
import { DayNightMode } from '../hooks/useDayNightMode';

interface TopBarProps {
  onOpenSpotlight: () => void;
  timeMode: DayNightMode;
}

const NAV_LINKS = [
  { label: 'صفحه اصلی', to: '/' },
  { label: 'مقایسه', to: '/comparison' },
  { label: 'محاسبه‌گرها', to: '/calculators' },
  { label: 'دستیار هوشمند', to: '/ai-tools' },
  { label: 'محله‌ها', to: '/neighborhoods' },
];

export const TopBar: React.FC<TopBarProps> = ({ onOpenSpotlight, timeMode }) => {
  const isNight = timeMode === 'night';

  return (
    <div className="sticky top-2.5 z-30 px-3 sm:px-6 lg:px-8 pointer-events-none">
      <header className="pointer-events-auto max-w-[1280px] mx-auto glass-menubar rounded-2xl h-12 sm:h-11 px-3 sm:px-4 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-w-0 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 rounded-lg"
        >
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 text-white inline-flex items-center justify-center shadow-sm shrink-0"
          >
            <Building2 className="w-3.5 h-3.5" />
          </span>
          <span className="font-display text-sm sm:text-[15px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
            گروه املاک کسترل
          </span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-1 text-xs lg:text-[13px] font-medium"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                  isActive
                    ? 'text-slate-950 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="menubar-active-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-lg bg-white/85 dark:bg-white/15 border border-white/80 dark:border-white/15 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Automatic theme readout + Spotlight search trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap"
            title="حالت روز و شب به‌صورت خودکار از ساعت محلی شما تنظیم می‌شود (روز: ۶ تا ۱۸)"
          >
            {isNight ? (
              <Moon className="w-3.5 h-3.5 text-indigo-300" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            )}
            <span>{isNight ? 'شب خودکار' : 'روز خودکار'}</span>
          </span>

          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="جستجوی سریع (Ctrl+K)"
            className="inline-flex items-center gap-2 h-8 px-2.5 sm:px-3 rounded-lg bg-slate-900/[0.06] dark:bg-white/[0.1] hover:bg-slate-900/[0.1] dark:hover:bg-white/[0.16] border border-slate-900/[0.05] dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">جستجو</span>
            <kbd
              dir="ltr"
              className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-300/60 dark:border-white/15"
            >
              ⌘K
            </kbd>
          </button>
        </div>
      </header>
    </div>
  );
};
