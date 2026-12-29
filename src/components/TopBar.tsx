import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, User } from 'lucide-react';
import { ROLE_LABELS } from '../data/sampleListings';
import { useAppStore } from '../context/AppStoreContext';

interface TopBarProps {
  onOpenSpotlight: () => void;
}

const NAV_LINKS = [
  { label: 'صفحه اصلی', to: '/' },
  { label: 'نقشه', to: '/map' },
  { label: 'مقایسه', to: '/comparison' },
  { label: 'محاسبه‌گرها', to: '/calculators' },
  { label: 'دستیار هوشمند', to: '/ai-tools' },
  { label: 'محله‌ها', to: '/neighborhoods' },
];

export const TopBar: React.FC<TopBarProps> = ({ onOpenSpotlight }) => {
  const { currentUser, role } = useAppStore();

  return (
    <div className="sticky top-2.5 z-30 px-3 sm:px-6 lg:px-8 pointer-events-none">
      <header className="pointer-events-auto max-w-[1280px] mx-auto glass-menubar rounded-2xl h-12 sm:h-11 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-5">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-w-0 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 rounded-lg"
        >
          <img
            src="/logo/kestrel-icon.svg"
            alt=""
            aria-hidden="true"
            className="w-7 h-7 shrink-0"
          />
          <span className="font-display text-sm sm:text-[15px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
            گروه املاک کسترل
          </span>
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden lg:flex items-center gap-0.5 text-xs xl:text-[13px] font-medium"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative px-2.5 xl:px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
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

        {/* Zone 3: Spotlight search + Account / Panel link */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="جستجوی سریع (Ctrl+K)"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-900/[0.06] dark:bg-white/[0.1] hover:bg-slate-900/[0.1] dark:hover:bg-white/[0.16] border border-slate-900/[0.05] dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" aria-hidden="true" />
            <span className="hidden sm:inline">جستجو</span>
          </button>

          <NavLink
            to="/account"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                isActive
                  ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent'
                  : 'bg-white/75 dark:bg-white/[0.12] hover:bg-white dark:hover:bg-white/[0.2] border-white/80 dark:border-white/15 text-slate-900 dark:text-white'
              }`
            }
          >
            <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">
              {currentUser ? `پنل ${ROLE_LABELS[role]}` : 'ورود / پنل'}
            </span>
          </NavLink>
        </div>
      </header>
    </div>
  );
};
