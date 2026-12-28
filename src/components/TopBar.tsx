import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  onExploreListings: () => void;
}

const NAV_LINKS = [
  { label: 'صفحه اصلی', to: '/' },
  { label: 'مقایسه املاک', to: '/comparison' },
  { label: 'محاسبه‌گرها', to: '/calculators' },
  { label: 'دستیار هوشمند', to: '/ai-tools' },
  { label: 'محله‌ها', to: '/neighborhoods' },
];

export const TopBar: React.FC<TopBarProps> = ({ onExploreListings }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={handleLinkClick}
          className="font-display text-base min-[360px]:text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16324F]"
        >
          گروه املاک کسترل
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16324F] ${
                  isActive
                    ? 'text-[#16324F] font-semibold underline decoration-2 decoration-[#16324F]'
                    : 'hover:text-slate-900 hover:underline decoration-slate-400'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExploreListings}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16324F]"
          >
            جستجوی املاک
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#16324F]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white px-4 py-3">
          <nav aria-label="منوی موبایل" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#16324F]/8 text-[#16324F] font-semibold'
                      : 'font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onExploreListings();
              }}
              className="mt-2 w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors cursor-pointer"
            >
              جستجوی املاک
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
