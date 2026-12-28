import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GitCompareArrows,
  Mail,
  Phone,
} from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  toPersianDigits,
} from '../utils/persianFormat';
import { CardOriginRect } from './ListingCard';
import { MacWindow } from './MacWindow';
import { NeighborhoodMapPreview } from './NeighborhoodMapPreview';
import { PropertyMedia } from './PropertyMedia';

interface PropertyDetailModalProps {
  listing: PropertyListing | null;
  originRect?: CardOriginRect | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  isCompared?: boolean;
  onToggleCompare?: (listing: PropertyListing) => void;
  compareFull?: boolean;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  listing,
  originRect,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  isCompared = false,
  onToggleCompare,
  compareFull = false,
}) => {
  const [copiedRef, setCopiedRef] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setCopiedRef(false);
  }, [listing?.id]);

  useEffect(() => {
    if (!listing) {
      setIsExpanded(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowLeft' && hasNext) {
        onNext();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [listing, onClose, onPrev, onNext, hasPrev, hasNext]);

  const initialOffset = originRect
    ? {
        x: Math.max(-360, Math.min(360, originRect.x - window.innerWidth / 2)),
        y: Math.max(-280, Math.min(280, originRect.y - window.innerHeight / 2)),
        scale: 0.42,
        opacity: 0,
      }
    : { x: 0, y: 24, scale: 0.92, opacity: 0 };

  const handleCopyReference = async () => {
    if (!listing) return;
    try {
      await navigator.clipboard.writeText(
        `${listing.referenceCode} — ${listing.title} (${listing.address})`
      );
    } catch {
      // Fallback ignored cleanly
    }
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 2400);
  };

  const specs = listing
    ? [
        { label: 'نوع ملک', value: PROPERTY_TYPE_LABELS[listing.type] },
        {
          label: listing.type === 'land' ? 'مساحت قطعه' : 'زیربنای مفید',
          value: listing.areaLabel,
        },
        ...(listing.bedrooms !== undefined
          ? [{ label: 'تعداد خواب', value: `${formatPersianNumber(listing.bedrooms)} خواب` }]
          : []),
        ...(listing.bathrooms !== undefined
          ? [{ label: 'سرویس بهداشتی', value: formatPersianNumber(listing.bathrooms) }]
          : []),
        ...(listing.lotSize ? [{ label: 'مساحت زمین', value: listing.lotSize }] : []),
        { label: 'کاربری / پهنه', value: listing.zoning },
        ...(listing.yearBuilt
          ? [{ label: 'سال ساخت', value: toPersianDigits(listing.yearBuilt) }]
          : []),
        { label: 'پارکینگ / بر ملک', value: listing.parkingOrFrontage },
        {
          label: 'برآورد شارژ / عوارض ماهانه',
          value: formatTomanCompact(listing.estimatedMonthlyFee),
        },
      ]
    : [];

  return (
    <AnimatePresence>
      {listing && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="property-detail-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/40 dark:bg-slate-950/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            key={listing.id}
            initial={initialOffset}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.78 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full transition-[max-width] duration-200 ${
              isExpanded ? 'max-w-[1200px]' : 'max-w-4xl'
            }`}
          >
            <MacWindow
              title={listing.title}
              subtitle={`کد ${listing.referenceCode} · ${PROPERTY_TYPE_LABELS[listing.type]} · ${listing.neighborhood}`}
              onClose={onClose}
              closeLabel="بستن جزئیات ملک"
              onToggleExpand={() => setIsExpanded((v) => !v)}
              isExpanded={isExpanded}
              expandLabel={isExpanded ? 'اندازه استاندارد پنجره' : 'بزرگ‌نمایی پنجره جزئیات'}
              className="rounded-b-none sm:rounded-[22px] h-[94dvh] sm:h-auto sm:max-h-[92vh] text-right"
              bodyClassName="overflow-y-auto"
              headerRight={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={onPrev}
                    disabled={!hasPrev}
                    aria-label="ملک قبلی"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    disabled={!hasNext}
                    aria-label="ملک بعدی"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              }
            >
              {/* Media Showcase */}
              <div className="aspect-[4/3] sm:aspect-[16/9] w-full bg-slate-200/70 dark:bg-slate-800/70 border-b border-slate-900/[0.06] dark:border-white/[0.1] overflow-hidden">
                <PropertyMedia
                  imageUrl={listing.imageUrl}
                  imageAlt={listing.imageAlt}
                  plateType={listing.plateType}
                  title={listing.title}
                  referenceCode={listing.referenceCode}
                />
              </div>

              {/* Body */}
              <div className="p-4 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-900/[0.07] dark:border-white/[0.1]">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-blue-700 dark:text-sky-300 mb-1.5">
                      {listing.listedDate} · {listing.neighborhood}
                    </p>
                    <h2
                      id="property-detail-title"
                      className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] break-words"
                    >
                      {listing.title}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 break-words">
                      {listing.address}
                    </p>
                  </div>

                  <div className="sm:text-left shrink-0">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      قیمت پیشنهادی
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {formatTomanCompact(listing.price)}
                    </div>
                  </div>
                </div>

                {/* Specifications Grid */}
                <div className="py-5 sm:py-6 border-b border-slate-900/[0.07] dark:border-white/[0.1]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
                    مشخصات فنی ملک
                  </h3>
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-x-5 sm:gap-x-6 gap-y-4">
                    {specs.map((spec) => (
                      <div key={spec.label} className="min-w-0">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {spec.label}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums break-words">
                          {spec.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Description & Highlights */}
                <div className="py-5 sm:py-6 border-b border-slate-900/[0.07] dark:border-white/[0.1] grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                  <div className="lg:col-span-7">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                      توضیحات تکمیلی
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                      {listing.description}
                    </p>
                  </div>
                  <div className="lg:col-span-5">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                      ویژگی‌های شاخص
                    </h3>
                    <ul className="space-y-2.5">
                      {listing.highlights.map((item) => (
                        <li
                          key={item}
                          className="text-sm text-slate-700 dark:text-slate-300 leading-snug flex items-start gap-2.5"
                        >
                          <span
                            className="text-blue-600 dark:text-sky-400 font-bold select-none"
                            aria-hidden="true"
                          >
                            –
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Map Preview */}
                <NeighborhoodMapPreview
                  neighborhood={listing.neighborhood}
                  address={listing.address}
                  listingId={listing.id}
                />

                {/* Advisor Contact */}
                <div className="pt-5 sm:pt-6">
                  <div className="glass-subtle rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        مشاور اختصاصی فایل
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {listing.agent.name} ·{' '}
                        <span className="font-normal text-slate-600 dark:text-slate-300">
                          {listing.agent.role}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                          <span dir="ltr">{listing.agent.phone}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                          <span dir="ltr" className="break-all">
                            {listing.agent.email}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full md:w-auto">
                      {onToggleCompare && (
                        <button
                          type="button"
                          onClick={() => onToggleCompare(listing)}
                          disabled={!isCompared && compareFull}
                          className={`inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                            isCompared
                              ? 'bg-gradient-to-l from-indigo-600 to-blue-600 text-white border-transparent'
                              : 'text-slate-800 dark:text-slate-100 bg-white/75 dark:bg-slate-800/75 border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          {isCompared ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>در فهرست مقایسه</span>
                            </>
                          ) : (
                            <>
                              <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{compareFull ? 'ظرفیت پر است' : 'افزودن به مقایسه'}</span>
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCopyReference}
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white/75 dark:bg-slate-800/75 border border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedRef ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true" />
                            <span>کپی شد ({listing.referenceCode})</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>کپی کد ملک</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mac-btn-primary inline-flex items-center justify-center min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                      >
                        بازگشت به فهرست
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </MacWindow>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
