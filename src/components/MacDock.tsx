import React, { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Calculator,
  GitCompareArrows,
  Home,
  Map as MapIcon,
  MapPin,
  Scale,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useMotionCapabilities } from '../hooks/useMotionCapabilities';
import { formatPersianNumber } from '../utils/persianFormat';

interface MacDockProps {
  comparedCount: number;
  isChatOpen: boolean;
  isChatMinimized: boolean;
  onToggleChat: () => void;
  onOpenSpotlight: () => void;
}

interface DockItemConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  gradient: string;
  path?: string;
  onClick?: () => void;
  active?: boolean;
  badgeCount?: number;
  dotActive?: boolean;
  dividerBefore?: boolean;
}

interface DesktopDockIconProps {
  item: DockItemConfig;
  mouseX: MotionValue<number>;
  enableMagnify: boolean;
}

const DesktopDockIcon: React.FC<DesktopDockIconProps> = ({
  item,
  mouseX,
  enableMagnify,
}) => {
  const ref = useRef<HTMLButtonElement | null>(null);

  const distance = useTransform(mouseX, (val) => {
    if (!enableMagnify || val === Infinity) return 180;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return 180;
    return val - (rect.x + rect.width / 2);
  });

  const targetSize = useTransform(distance, [-135, 0, 135], [46, 68, 46]);
  const size = useSpring(targetSize, { mass: 0.14, stiffness: 320, damping: 20 });
  const targetY = useTransform(distance, [-135, 0, 135], [0, -8, 0]);
  const y = useSpring(targetY, { mass: 0.14, stiffness: 320, damping: 20 });

  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center group">
      {/* Tooltip label rising above icon */}
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute -top-10 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap text-slate-900 dark:text-white bg-white/92 dark:bg-slate-900/92 backdrop-blur-md border border-white/85 dark:border-white/15 shadow-lg"
      >
        {item.label}
      </span>

      <motion.button
        ref={ref}
        type="button"
        onClick={item.onClick}
        aria-label={item.label}
        aria-current={item.active ? 'page' : undefined}
        style={enableMagnify ? { width: size, height: size, y } : { width: 46, height: 46 }}
        whileTap={{ scale: 0.9 }}
        className={`relative rounded-[14px] ${item.gradient} text-white flex items-center justify-center shadow-md border border-white/35 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500`}
      >
        <Icon className="w-[46%] h-[46%] drop-shadow-xs" />

        {item.badgeCount !== undefined && item.badgeCount > 0 && (
          <motion.span
            key={item.badgeCount}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 20 }}
            className="absolute -top-1.5 -left-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm tabular-nums"
          >
            {formatPersianNumber(item.badgeCount)}
          </motion.span>
        )}
      </motion.button>

      {/* macOS-style active indicator dot */}
      <span
        aria-hidden="true"
        className={`mt-1 w-1.5 h-1.5 rounded-full transition-opacity duration-200 ${
          item.dotActive || item.active
            ? 'opacity-100 bg-slate-800 dark:bg-white'
            : 'opacity-0'
        }`}
      />
    </div>
  );
};

export const MacDock: React.FC<MacDockProps> = ({
  comparedCount,
  isChatOpen,
  isChatMinimized,
  onToggleChat,
  onOpenSpotlight,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const mouseX = useMotionValue(Infinity);
  const { enableInteractive3D } = useMotionCapabilities();

  const items: DockItemConfig[] = [
    {
      id: 'home',
      label: 'صفحه اصلی',
      shortLabel: 'خانه',
      icon: Home,
      gradient: 'bg-gradient-to-br from-sky-500 to-blue-600',
      path: '/',
      active: location.pathname === '/',
      onClick: () => navigate('/'),
    },
    {
      id: 'map',
      label: 'نقشه املاک اصفهان',
      shortLabel: 'نقشه',
      icon: MapIcon,
      gradient: 'bg-gradient-to-br from-teal-500 to-emerald-600',
      path: '/map',
      active: location.pathname === '/map',
      onClick: () => navigate('/map'),
    },
    {
      id: 'comparison',
      label: 'مقایسه املاک',
      shortLabel: 'مقایسه',
      icon: GitCompareArrows,
      gradient: 'bg-gradient-to-br from-indigo-500 to-violet-600',
      path: '/comparison',
      active: location.pathname === '/comparison',
      badgeCount: comparedCount,
      onClick: () => navigate('/comparison'),
    },
    {
      id: 'calculators',
      label: 'محاسبه‌گرها',
      shortLabel: 'محاسبه',
      icon: Calculator,
      gradient: 'bg-gradient-to-br from-amber-400 to-orange-500',
      path: '/calculators',
      active: location.pathname === '/calculators',
      onClick: () => navigate('/calculators'),
    },
    {
      id: 'ai-tools',
      label: 'دستیار هوشمند',
      shortLabel: 'هوشمند',
      icon: Sparkles,
      gradient: 'bg-gradient-to-br from-fuchsia-500 to-purple-600',
      path: '/ai-tools',
      active: location.pathname === '/ai-tools',
      onClick: () => navigate('/ai-tools'),
    },
    {
      id: 'neighborhoods',
      label: 'محله‌ها',
      shortLabel: 'محله‌ها',
      icon: MapPin,
      gradient: 'bg-gradient-to-br from-emerald-500 to-green-600',
      path: '/neighborhoods',
      active: location.pathname === '/neighborhoods',
      onClick: () => navigate('/neighborhoods'),
    },
    {
      id: 'account',
      label: 'حساب و پنل کاربری',
      shortLabel: 'پنل',
      icon: User,
      gradient: 'bg-gradient-to-br from-blue-600 to-indigo-700',
      path: '/account',
      active: location.pathname === '/account',
      onClick: () => navigate('/account'),
    },
    {
      id: 'spotlight',
      label: 'جستجوی سریع',
      shortLabel: 'جستجو',
      icon: Search,
      gradient: 'bg-gradient-to-br from-slate-600 to-slate-800',
      dividerBefore: true,
      onClick: onOpenSpotlight,
    },
    {
      id: 'chatbot',
      label: isChatMinimized ? 'بازگردانی مشاور حقوقی' : 'مشاور حقوقی',
      shortLabel: 'حقوقی',
      icon: Scale,
      gradient: 'bg-gradient-to-br from-cyan-500 to-blue-700',
      dotActive: isChatOpen || isChatMinimized,
      onClick: onToggleChat,
    },
  ];

  // Mobile bottom tab bar shows the 6 core items so labels stay comfortable on narrow phones
  const mobileTabIds = new Set(['home', 'map', 'comparison', 'calculators', 'account', 'chatbot']);
  const mobileTabs = items.filter((item) => mobileTabIds.has(item.id));

  return (
    <>
      {/* Desktop Floating Magnifying Dock */}
      <nav
        aria-label="داک ناوبری"
        onMouseMove={(e) => {
          if (enableInteractive3D) {
            mouseX.set(e.clientX);
          }
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="hidden md:flex fixed bottom-3 left-1/2 -translate-x-1/2 z-30 glass-dock rounded-[22px] px-3 pt-2.5 pb-1.5 items-end gap-2.5"
      >
        {items.map((item) => (
          <React.Fragment key={item.id}>
            {item.dividerBefore && (
              <span
                aria-hidden="true"
                className="w-px h-9 mb-2.5 mx-0.5 bg-slate-900/15 dark:bg-white/20 shrink-0"
              />
            )}
            <DesktopDockIcon
              item={item}
              mouseX={mouseX}
              enableMagnify={enableInteractive3D}
            />
          </React.Fragment>
        ))}
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="منوی پایین موبایل"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 glass-dock border-t border-white/80 dark:border-white/15 rounded-t-2xl px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-6 gap-0.5"
      >
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active || item.dotActive);
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 bg-white/65 dark:bg-white/10'
                  : 'text-slate-600 dark:text-slate-300 active:bg-white/40 dark:active:bg-white/10'
              }`}
            >
              <span className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className="absolute -top-1.5 -left-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {formatPersianNumber(item.badgeCount)}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-medium leading-none truncate max-w-full">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
