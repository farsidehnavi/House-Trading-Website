import React from 'react';
import { ArrowUpLeft, Check, GitCompareArrows } from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import { formatPersianNumber, formatTomanCompact } from '../utils/persianFormat';
import { PropertyMedia } from './PropertyMedia';

interface ListingCardProps {
  listing: PropertyListing;
  onSelect: (listing: PropertyListing) => void;
  isCompared: boolean;
  onToggleCompare: (listing: PropertyListing) => void;
  compareFull: boolean;
}

function buildKeySpecsLine(listing: PropertyListing): string {
  if (listing.type === 'land') {
    return `${listing.areaLabel} · ${listing.parkingOrFrontage}`;
  }
  if (listing.type === 'commercial') {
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
}) => {
  const disableAddCompare = !isCompared && compareFull;

  return (
    <article className="bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300">
      {/* Independent image trigger (never nests inner buttons) */}
      <button
        type="button"
        onClick={() => onSelect(listing)}
        aria-label={`باز کردن جزئیات ${listing.title}`}
        className="block w-full aspect-[4/3] overflow-hidden bg-slate-100 border-b border-slate-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#16324F]"
      >
        <PropertyMedia
          imageUrl={listing.imageUrl}
          imageAlt={listing.imageAlt}
          plateType={listing.plateType}
          title={listing.title}
          referenceCode={listing.referenceCode}
        />
      </button>

      {/* Card body without wrapping interactive footer buttons */}
      <div className="p-4 sm:p-5 pb-4 flex-1 flex flex-col w-full min-w-0">
        {/* Unboxed metadata with typographic separators */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <span className="font-medium text-[#16324F]">
            {PROPERTY_TYPE_LABELS[listing.type]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{listing.neighborhood}</span>
          <span aria-hidden="true">·</span>
          <span>{listing.listedDate}</span>
        </div>

        <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug mt-1.5 break-words">
          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="text-right hover:text-[#16324F] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16324F]"
          >
            {listing.title}
          </button>
        </h3>
        <p className="text-sm text-slate-600 mt-0.5 break-words">{listing.address}</p>

        <p className="text-xs text-slate-500 mt-3 tabular-nums">
          {buildKeySpecsLine(listing)}
        </p>

        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3 w-full">
          <span className="text-base font-semibold text-slate-900 tabular-nums">
            {formatTomanCompact(listing.price)}
          </span>
          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-[#16324F] bg-white border border-[#16324F]/35 rounded-lg hover:bg-[#16324F] hover:text-white hover:border-[#16324F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16324F]"
          >
            <span>مشاهده جزئیات</span>
            <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Clean sibling compare action footer */}
      <div className="px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500 tabular-nums">
          متری {formatTomanCompact(Math.round(listing.price / Math.max(listing.areaSqm, 1)))}
        </span>
        <button
          type="button"
          onClick={() => onToggleCompare(listing)}
          disabled={disableAddCompare}
          aria-pressed={isCompared}
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            isCompared
              ? 'bg-[#16324F] text-white'
              : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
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
              <span>{disableAddCompare ? 'ظرفیت مقایسه پر است' : 'افزودن به مقایسه'}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
