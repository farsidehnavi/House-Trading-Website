import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import { PropertyMedia } from './PropertyMedia';

interface ListingCardProps {
  listing: PropertyListing;
  onSelect: (listing: PropertyListing) => void;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function buildKeySpecsLine(listing: PropertyListing): string {
  if (listing.type === 'land') {
    return `${listing.areaLabel} · ${listing.parkingOrFrontage}`;
  }
  if (listing.type === 'commercial') {
    return `${listing.areaLabel} · ${listing.parkingOrFrontage}`;
  }
  const parts: string[] = [];
  if (listing.bedrooms !== undefined) {
    parts.push(`${listing.bedrooms} Bed`);
  }
  if (listing.bathrooms !== undefined) {
    parts.push(`${listing.bathrooms} Bath`);
  }
  parts.push(listing.areaLabel);
  return parts.join(' · ');
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, onSelect }) => {
  return (
    <article className="bg-white border border-slate-200/90 rounded-xl overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300">
      <button
        type="button"
        onClick={() => onSelect(listing)}
        className="w-full h-full text-left flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#16324F]"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
          <PropertyMedia
            imageUrl={listing.imageUrl}
            imageAlt={listing.imageAlt}
            plateType={listing.plateType}
            title={listing.title}
            referenceCode={listing.referenceCode}
          />
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col w-full min-w-0">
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
            {listing.title}
          </h3>
          <p className="text-sm text-slate-600 mt-0.5 break-words">{listing.address}</p>

          <p className="text-xs text-slate-500 mt-3 mb-4 tabular-nums">
            {buildKeySpecsLine(listing)}
          </p>

          <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3 w-full">
            <span className="text-base font-semibold text-slate-900 tabular-nums">
              {currencyFormatter.format(listing.price)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16324F] whitespace-nowrap shrink-0">
              <span>View details</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
};
