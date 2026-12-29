import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { ArrowUpLeft, Check, EyeOff, GitCompareArrows, Heart } from 'lucide-react';
import { LISTING_STATUS_LABELS, PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { useMotionCapabilities } from '../hooks/useMotionCapabilities';
import { PropertyListing } from '../types/realEstate';
import { formatPersianNumber, formatTomanCompact } from '../utils/persianFormat';
import { PropertyMedia } from './PropertyMedia';

export interface CardOriginRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ListingCardProps {
  listing: PropertyListing;
  onSelect: (listing: PropertyListing, originRect?: CardOriginRect) => void;
  isCompared: boolean;
  onToggleCompare: (listing: PropertyListing) => void;
  compareFull: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (listingId: string) => void;
}

function buildKeySpecsLine(listing: PropertyListing): string {
  if (listing.type === 'land' || listing.type === 'commercial') {
    return `${listing.areaLabel} · ${listing.parkingOrFrontage}`;
  }
  const parts: string[] = [];
  if (listing.bedrooms !== undefined) {
    parts.push(`${formatPersianNumber(listing.bedrooms)} خواب`);
  }
  if (listing.bathrooms !== undefined) {
    parts.push(`${formatPersianNumber(listing.bathrooms)} سرویس`);
  }
  parts.push(listing.areaLabel);
  return parts.join(' · ');
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onSelect,
  isCompared,
  onToggleCompare,
  compareFull,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const disableAddCompare = !isCompared && compareFull;
  const cardRef = useRef<HTMLElement | null>(null);
  const { enableInteractive3D } = useMotionCapabilities();
  const [isHovered, setIsHovered] = useState(false);

  // Motion values for smooth 3D tilt + moving light reflection
  const rotateXTarget = useMotionValue(0);
  const rotateYTarget = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(35);

  const rotateX = useSpring(rotateXTarget, { stiffness: 260, damping: 22, mass: 0.5 });
  const rotateY = useSpring(rotateYTarget, { stiffness: 260, damping: 22, mass: 0.5 });

  const glareBackground = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.06) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enableInteractive3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const tiltX = (0.5 - py) * 11;
    const tiltY = (px - 0.5) * 12;

    rotateXTarget.set(tiltX);
    rotateYTarget.set(tiltY);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseEnter = () => {
    if (enableInteractive3D) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rotateXTarget.set(0);
    rotateYTarget.set(0);
    glareX.set(50);
    glareY.set(35);
  };

  const handleOpenDetails = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    onSelect(
      listing,
      rect
        ? {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            width: rect.width,
            height: rect.height,
          }
        : undefined
    );
  };

  return (
    <div style={{ perspective: enableInteractive3D ? 1150 : undefined }} className="h-full">
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          enableInteractive3D
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative h-full glass-panel rounded-[22px] overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-2xl"
      >
        {/* Dynamic moving light glare on tilt */}
        {enableInteractive3D && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[22px]"
          />
        )}

        {/* Lifted image layer */}
        <div
          className="p-2.5 pb-0"
          style={enableInteractive3D ? { transform: 'translateZ(20px)' } : undefined}
        >
          <button
            type="button"
            onClick={handleOpenDetails}
            aria-label={`باز کردن جزئیات ${listing.title}`}
            className="block w-full aspect-[4/3] overflow-hidden rounded-[16px] bg-slate-200/70 dark:bg-slate-800/70 border border-white/60 dark:border-white/10 shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <div
              className={`w-full h-full transition-transform duration-300 ${
                isHovered && enableInteractive3D ? 'scale-[1.04]' : 'scale-100'
              }`}
            >
              <PropertyMedia
                imageUrl={listing.imageUrl}
                imageAlt={listing.imageAlt}
                plateType={listing.plateType}
                title={listing.title}
                referenceCode={listing.referenceCode}
              />
            </div>
          </button>
        </div>

        {/* Body with subtly lifted content layers (never nests buttons) */}
        <div
          className="p-4 sm:p-5 pb-4 flex-1 flex flex-col w-full min-w-0"
          style={enableInteractive3D ? { transform: 'translateZ(14px)' } : undefined}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-blue-700 dark:text-sky-300">
                {PROPERTY_TYPE_LABELS[listing.type]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{listing.neighborhood}</span>
              {listing.isInternal && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                  <EyeOff className="w-2.5 h-2.5" />
                  داخلی
                </span>
              )}
              {listing.status !== 'approved' && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                  {LISTING_STATUS_LABELS[listing.status]}
                </span>
              )}
            </div>
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(listing.id)}
                aria-label={isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                aria-pressed={isFavorite}
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isFavorite
                    ? 'text-rose-500 bg-rose-500/15'
                    : 'text-slate-400 hover:text-rose-500 hover:bg-rose-500/10'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-snug mt-1.5 break-words">
            <button
              type="button"
              onClick={handleOpenDetails}
              className="text-right hover:text-blue-700 dark:hover:text-sky-300 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded"
            >
              {listing.title}
            </button>
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 break-words">
            {listing.address}
          </p>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 tabular-nums">
            {buildKeySpecsLine(listing)}
          </p>

          {/* Lifted Price + real standalone Details button */}
          <div
            className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3 w-full"
            style={enableInteractive3D ? { transform: 'translateZ(28px)' } : undefined}
          >
            <span className="text-base font-bold text-slate-950 dark:text-white tabular-nums drop-shadow-xs">
              {formatTomanCompact(listing.price)}
            </span>
            <button
              type="button"
              onClick={handleOpenDetails}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-sky-200 bg-white/80 dark:bg-slate-800/75 border border-blue-600/30 dark:border-sky-400/35 rounded-xl hover:bg-gradient-to-l hover:from-blue-600 hover:to-indigo-600 hover:text-white hover:border-transparent hover:shadow-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <span>مشاهده جزئیات</span>
              <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clean sibling compare action footer */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-slate-900/[0.06] dark:border-white/[0.08] bg-white/35 dark:bg-slate-900/30 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            متری {formatTomanCompact(Math.round(listing.price / Math.max(listing.areaSqm, 1)))}
          </span>
          <motion.button
            type="button"
            whileTap={disableAddCompare ? undefined : { scale: 0.9 }}
            animate={isCompared ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 20 }}
            onClick={() => onToggleCompare(listing)}
            disabled={disableAddCompare}
            aria-pressed={isCompared}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              isCompared
                ? 'bg-gradient-to-l from-indigo-600 to-blue-600 text-white border-transparent shadow-sm'
                : 'text-slate-700 dark:text-slate-200 border-slate-900/10 dark:border-white/15 hover:bg-white/70 dark:hover:bg-white/10'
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
                <span>{disableAddCompare ? 'ظرفیت پر است' : 'افزودن به مقایسه'}</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.article>
    </div>
  );
};
