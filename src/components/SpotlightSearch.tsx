import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Building2,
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
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import { formatTomanCompact } from '../utils/persianFormat';

interface SpotlightSearchProps {
  isOpen: boolean;
  listings: PropertyListing[];
  onClose: () => void;
  onSelectListing: (listing: PropertyListing) => void;
  onOpenChat: () => void;
  onLoadSampleCompare: () => void;
}

interface SpotlightItem {
  id: string;
  group: 'املاک' | 'صفحات' | 'عملیات سریع';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  action: () => void;
  keywords: string;
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({
  isOpen,
  listings,
  onClose,
  onSelectListing,
  onOpenChat,
  onLoadSampleCompare,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allItems = useMemo<SpotlightItem[]>(() => {
    const pages: SpotlightItem[] = [
      {
        id: 'page-home',
        group: 'صفحات',
        title: 'صفحه اصلی و جستجوی املاک',
        subtitle: 'مشاهده آخرین فایل‌ها و فیلتر پیشرفته',
        icon: <Home className="w-4 h-4 text-blue-500" />,
        keywords: 'خانه صفحه اصلی جستجو آگهی لیست',
        action: () => navigate('/'),
      },
      {
        id: 'page-comparison',
        group: 'صفحات',
        title: 'مقایسه هم‌زمان املاک',
        subtitle: 'بررسی کنار هم تا ۳ ملک انتخابی',
        icon: <GitCompareArrows className="w-4 h-4 text-indigo-500" />,
        keywords: 'مقایسه جدول کنار هم قیمت متری',
        action: () => navigate('/comparison'),
      },
      {
        id: 'page-calculators',
        group: 'صفحات',
        title: 'محاسبه‌گرهای هوشمند ملکی',
        subtitle: 'کمیسیون، تخمین قیمت روز، سود و مشارکت در ساخت',
        icon: <Calculator className="w-4 h-4 text-amber-500" />,
        keywords: 'محاسبه کمیسیون تخمین قیمت مشارکت ساخت سود سرمایه گذاری',
        action: () => navigate('/calculators'),
      },
      {
        id: 'page-ai',
        group: 'صفحات',
        title: 'دستیار هوشمند املاک',
        subtitle: 'تطبیق خریدار، وکیل قراردادی و تولید آگهی',
        icon: <Sparkles className="w-4 h-4 text-fuchsia-500" />,
        keywords: 'هوش مصنوعی دستیار تطبیق وکیل قرارداد تولید آگهی',
        action: () => navigate('/ai-tools'),
      },
      {
        id: 'page-map',
        group: 'صفحات',
        title: 'نقشه تعاملی املاک اصفهان',
        subtitle: 'جستجو روی نقشه با خوشه‌بندی نشانگرها',
        icon: <MapIcon className="w-4 h-4 text-teal-500" />,
        keywords: 'نقشه اصفهان لوکیشن موقعیت مارکر',
        action: () => navigate('/map'),
      },
      {
        id: 'page-account',
        group: 'صفحات',
        title: 'حساب کاربری و پنل نقش‌ها',
        subtitle: 'مدیر، مشاور، مالک/سازنده و خریدار',
        icon: <User className="w-4 h-4 text-blue-600" />,
        keywords: 'حساب ورود ثبت نام پنل مدیر مشاور مالک سازنده خریدار علاقه‌مندی',
        action: () => navigate('/account'),
      },
      {
        id: 'page-neighborhoods',
        group: 'صفحات',
        title: 'محله‌ها و مناطق اصفهان',
        subtitle: 'چهارباغ بالا، مرداویج، عباس‌آباد، سپاهان‌شهر و مشتاق',
        icon: <MapPin className="w-4 h-4 text-emerald-500" />,
        keywords: 'محله منطقه چهارباغ جلفا مرداویج شیخ صدوق عباس آباد سپاهان شهر مشتاق باغ غدیر اصفهان',
        action: () => navigate('/neighborhoods'),
      },
    ];

    const actions: SpotlightItem[] = [
      {
        id: 'act-chat',
        group: 'عملیات سریع',
        title: 'باز کردن مشاور حقوقی و قوانین شهرداری',
        subtitle: 'پاسخ‌گویی درباره قراردادها، سند و ماده ۱۰۰',
        icon: <Scale className="w-4 h-4 text-cyan-500" />,
        keywords: 'چت بات مشاور حقوقی شهرداری ماده 100 سند وکیل',
        action: onOpenChat,
      },
      {
        id: 'act-sample-compare',
        group: 'عملیات سریع',
        title: 'بارگذاری مقایسه ۳ ملک نمونه',
        subtitle: 'مشاهده سریع جدول مقایسه',
        icon: <GitCompareArrows className="w-4 h-4 text-violet-500" />,
        keywords: 'نمونه مقایسه سریع جدول',
        action: () => {
          onLoadSampleCompare();
          navigate('/comparison');
        },
      },
    ];

    const listingItems: SpotlightItem[] = listings.map((listing) => ({
      id: `listing-${listing.id}`,
      group: 'املاک',
      title: listing.title,
      subtitle: `${PROPERTY_TYPE_LABELS[listing.type]} · ${listing.neighborhood} · ${formatTomanCompact(listing.price)}`,
      icon: <Building2 className="w-4 h-4 text-sky-500" />,
      keywords: [
        listing.title,
        listing.neighborhood,
        listing.address,
        listing.referenceCode,
        PROPERTY_TYPE_LABELS[listing.type],
        ...listing.highlights,
      ].join(' '),
      action: () => onSelectListing(listing),
    }));

    return [...listingItems, ...pages, ...actions];
  }, [listings, navigate, onOpenChat, onLoadSampleCompare, onSelectListing]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.filter((item) => item.group !== 'املاک').concat(allItems.slice(0, 4));
    }
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, results, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="جستجوی سریع"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 440, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl glass-window rounded-[22px] overflow-hidden text-right"
          >
            {/* Search Input Header */}
            <div className="px-4 sm:px-5 h-14 flex items-center gap-3 border-b border-slate-900/[0.08] dark:border-white/[0.1]">
              <Search className="w-5 h-5 text-blue-500 shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی سریع در املاک، صفحات، محاسبه‌گرها و ابزارها..."
                className="flex-1 bg-transparent text-base sm:text-[15px] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
              />
              <kbd
                dir="ltr"
                className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-900/[0.06] dark:bg-white/[0.1] text-slate-600 dark:text-slate-300"
              >
                ESC
              </kbd>
            </div>

            {/* Results List */}
            <div className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  نتیجه‌ای برای «{query}» پیدا نشد.
                </div>
              ) : (
                <ul role="listbox" className="space-y-0.5">
                  {results.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            item.action();
                            onClose();
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-blue-500/15 dark:bg-blue-500/25 text-slate-950 dark:text-white'
                              : 'text-slate-800 dark:text-slate-200 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-white/70 dark:border-white/10 flex items-center justify-center shrink-0 shadow-xs">
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">{item.title}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                                {item.group} · {item.subtitle}
                              </div>
                            </div>
                          </div>
                          {isSelected && (
                            <ArrowLeft className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
