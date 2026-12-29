import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  EyeOff,
  GitCompareArrows,
  Heart,
  Lock,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { LISTING_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { useAppStore } from '../context/AppStoreContext';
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
  const {
    currentUser,
    isStaff,
    favoriteIds,
    toggleFavorite,
    getPrivateDetails,
    hasRevealedConsultantPhone,
    submitVisitRequest,
  } = useAppStore();

  const [copiedRef, setCopiedRef] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Contact / visit request form (reveals consultant phone after submit)
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [message, setMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    setCopiedRef(false);
    setContactError('');
    setContactSubmitted(false);
    setVisitorName(currentUser?.name ?? '');
    setVisitorPhone(currentUser?.phone ?? '');
    setVisitorEmail(currentUser?.email ?? '');
    setPreferredTime('');
    setMessage('');
  }, [listing?.id, currentUser]);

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

  const privateDetails = listing ? getPrivateDetails(listing.id) : null;
  const phoneRevealed = listing ? hasRevealedConsultantPhone(listing.id) : false;
  const isFavorite = listing ? favoriteIds.includes(listing.id) : false;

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

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    setContactError('');
    const res = submitVisitRequest({
      listingId: listing.id,
      visitorName,
      visitorPhone,
      visitorEmail,
      preferredTime,
      message,
    });
    if (!res.ok) {
      setContactError(res.error || 'ارسال درخواست انجام نشد.');
      return;
    }
    setContactSubmitted(true);
  };

  const specs = listing
    ? [
        { label: 'نوع ملک', value: PROPERTY_TYPE_LABELS[listing.type] },
        { label: 'شهر و منطقه', value: `اصفهان · ${listing.neighborhood}` },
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
          ? [{ label: 'سال ساخت / تحویل', value: toPersianDigits(listing.yearBuilt) }]
          : []),
        { label: 'پارکینگ / بر ملک', value: listing.parkingOrFrontage },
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
              subtitle={`کد ${listing.referenceCode} · ${PROPERTY_TYPE_LABELS[listing.type]} · اصفهان، ${listing.neighborhood}`}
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
                    onClick={() => toggleFavorite(listing.id)}
                    aria-label={isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                    aria-pressed={isFavorite}
                    className={`w-7 h-7 rounded-lg inline-flex items-center justify-center cursor-pointer transition-colors ${
                      isFavorite
                        ? 'text-rose-500 bg-rose-500/15'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/15'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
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
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-700 dark:text-sky-300 mb-1.5">
                      <span>{listing.listedDate} · {listing.neighborhood}</span>
                      {listing.isInternal && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300">
                          <EyeOff className="w-3 h-3" />
                          <span>فایل داخلی</span>
                        </span>
                      )}
                      {listing.status !== 'approved' && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300">
                          {LISTING_STATUS_LABELS[listing.status]}
                        </span>
                      )}
                    </div>
                    <h2
                      id="property-detail-title"
                      className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] break-words"
                    >
                      {listing.title}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 break-words">
                      اصفهان، {listing.address}
                    </p>
                  </div>

                  <div className="sm:text-left shrink-0">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      قیمت فروش
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
                      {formatTomanCompact(listing.price)}
                    </div>
                  </div>
                </div>

                {/* Staff-Only Owner Private Contact Card */}
                {isStaff && privateDetails && (
                  <div className="my-5 rounded-2xl p-4 bg-amber-500/12 border border-amber-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>اطلاعات خصوصی مالک (فقط برای مدیر و مشاور قابل مشاهده است)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      <span className="font-semibold">نام مالک: {privateDetails.ownerName}</span>
                      <a
                        href={`tel:${privateDetails.ownerPhone.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-blue-700 dark:text-sky-300 font-semibold hover:underline tabular-nums"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{privateDetails.ownerPhone}</span>
                      </a>
                      {privateDetails.ownerEmail && (
                        <span dir="ltr" className="text-slate-600 dark:text-slate-300">
                          {privateDetails.ownerEmail}
                        </span>
                      )}
                    </div>
                    {privateDetails.ownerNote && (
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        یادداشت داخلی: {privateDetails.ownerNote}
                      </p>
                    )}
                  </div>
                )}

                {/* Construction Conditions */}
                {listing.isConstructionUnit && listing.constructionConditions && (
                  <div className="my-5 rounded-2xl p-4 bg-indigo-500/10 border border-indigo-500/25">
                    <div className="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">
                      شرایط واحد در حال ساخت / پیش‌فروش
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {listing.constructionConditions}
                    </p>
                  </div>
                )}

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

                {/* Real Leaflet + OpenStreetMap Map Preview */}
                <NeighborhoodMapPreview
                  neighborhood={listing.neighborhood}
                  address={listing.address}
                  approxLat={listing.approxLat}
                  approxLng={listing.approxLng}
                  exactLat={privateDetails?.exactLat}
                  exactLng={privateDetails?.exactLng}
                  showExactPin={Boolean(isStaff && privateDetails)}
                />

                {/* Advisor Contact & Gated Phone Number Reveal */}
                <div className="pt-5 sm:pt-6 space-y-4">
                  <div className="glass-subtle rounded-2xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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

                        {phoneRevealed ? (
                          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 mt-2.5 text-xs text-slate-700 dark:text-slate-200">
                            <a
                              href={`tel:${listing.agent.phone.replace(/[^\d+]/g, '')}`}
                              className="inline-flex items-center gap-1.5 font-bold text-blue-700 dark:text-sky-300 hover:underline tabular-nums"
                            >
                              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span dir="ltr">{listing.agent.phone}</span>
                            </a>
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                              <span dir="ltr" className="break-all">
                                {listing.agent.email}
                              </span>
                            </span>
                          </div>
                        ) : (
                          <p className="text-xs text-amber-800 dark:text-amber-300 mt-2 inline-flex items-center gap-1.5 font-medium">
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              شماره تماس مشاور پس از ثبت فرم درخواست بازدید / مشاوره در زیر نمایش داده می‌شود.
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {onToggleCompare && (
                          <button
                            type="button"
                            onClick={() => onToggleCompare(listing)}
                            disabled={!isCompared && compareFull}
                            className={`inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                              isCompared
                                ? 'bg-gradient-to-l from-indigo-600 to-blue-600 text-white border-transparent'
                                : 'text-slate-800 dark:text-slate-100 bg-white/75 dark:bg-slate-800/75 border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800'
                            }`}
                          >
                            {isCompared ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>در مقایسه</span>
                              </>
                            ) : (
                              <>
                                <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{compareFull ? 'ظرفیت پر' : 'مقایسه'}</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleCopyReference}
                          className="inline-flex items-center justify-center gap-2 min-h-[38px] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white/75 dark:bg-slate-800/75 border border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {copiedRef ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                              <span>کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>کپی کد</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Inline Visit / Contact Request Form */}
                    {!phoneRevealed ? (
                      <form
                        onSubmit={handleContactSubmit}
                        className="pt-4 border-t border-slate-900/[0.08] dark:border-white/[0.1] space-y-3"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          درخواست بازدید و نمایش شماره تماس مشاور
                        </div>
                        {contactError && (
                          <p className="text-xs text-rose-700 dark:text-rose-300">{contactError}</p>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            required
                            value={visitorName}
                            onChange={(e) => setVisitorName(e.target.value)}
                            placeholder="نام و نام خانوادگی"
                            className="glass-input h-10 px-3 text-xs sm:text-sm rounded-xl"
                          />
                          <input
                            type="tel"
                            required
                            value={visitorPhone}
                            onChange={(e) => setVisitorPhone(e.target.value)}
                            placeholder="شماره تماس (مثال: ۰۹۱۳...)"
                            className="glass-input h-10 px-3 text-xs sm:text-sm rounded-xl tabular-nums"
                          />
                          <input
                            type="text"
                            value={preferredTime}
                            onChange={(e) => setPreferredTime(e.target.value)}
                            placeholder="زمان پیشنهادی بازدید (اختیاری)"
                            className="glass-input h-10 px-3 text-xs sm:text-sm rounded-xl"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="توضیحات یا سوالات شما درباره این ملک..."
                          className="glass-input w-full p-3 text-xs sm:text-sm rounded-xl"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            پس از ارسال فرم، شماره مستقیم مشاور فوراً نمایش داده می‌شود.
                          </span>
                          <button
                            type="submit"
                            className="mac-btn-primary inline-flex items-center gap-1.5 min-h-[40px] px-5 py-2 text-xs font-semibold rounded-xl cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>ارسال درخواست و نمایش شماره</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      contactSubmitted && (
                        <div className="rounded-xl p-3 bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>
                            درخواست شما ثبت شد و شماره تماس مشاور در بالا نمایش داده شد.
                          </span>
                        </div>
                      )
                    )}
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
