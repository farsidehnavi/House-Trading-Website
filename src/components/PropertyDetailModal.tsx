import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Mail, Phone, X } from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import { PropertyMedia } from './PropertyMedia';

interface PropertyDetailModalProps {
  listing: PropertyListing | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  listing,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) => {
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    setCopiedRef(false);
  }, [listing?.id]);

  useEffect(() => {
    if (!listing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && hasNext) {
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

  if (!listing) {
    return null;
  }

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(
        `${listing.referenceCode} — ${listing.title} (${listing.address})`
      );
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2400);
    } catch {
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2400);
    }
  };

  const specs = [
    { label: 'Property Type', value: PROPERTY_TYPE_LABELS[listing.type] },
    { label: listing.type === 'land' ? 'Parcel Area' : 'Interior Area', value: listing.areaLabel },
    ...(listing.bedrooms !== undefined
      ? [{ label: 'Bedrooms', value: `${listing.bedrooms}` }]
      : []),
    ...(listing.bathrooms !== undefined
      ? [{ label: 'Bathrooms', value: `${listing.bathrooms}` }]
      : []),
    ...(listing.lotSize ? [{ label: 'Lot Size', value: listing.lotSize }] : []),
    { label: 'Zoning', value: listing.zoning },
    ...(listing.yearBuilt ? [{ label: 'Year Built', value: `${listing.yearBuilt}` }] : []),
    { label: 'Access / Parking', value: listing.parkingOrFrontage },
    {
      label: 'Est. Monthly Tax',
      value: `${currencyFormatter.format(listing.estimatedMonthlyTax)} / mo`,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-detail-title"
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white border-0 sm:border sm:border-slate-200 rounded-t-2xl sm:rounded-2xl max-w-4xl w-full h-[94dvh] sm:h-auto sm:max-h-[92vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-7 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-500 min-w-0 flex-1">
            <span className="font-semibold text-slate-900 tabular-nums shrink-0">
              {listing.referenceCode}
            </span>
            <span aria-hidden="true" className="shrink-0">·</span>
            <span className="truncate">{PROPERTY_TYPE_LABELS[listing.type]}</span>
            <span aria-hidden="true" className="hidden min-[380px]:inline shrink-0">·</span>
            <span className="hidden min-[380px]:inline truncate">{listing.neighborhood}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              aria-label="Previous property"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              aria-label="Next property"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close property details"
              className="ml-0.5 inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#16324F]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Media Showcase */}
        <div className="aspect-[4/3] sm:aspect-[16/9] w-full bg-slate-100 border-b border-slate-200/80 overflow-hidden">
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
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-200/80">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 mb-1.5">
                {listing.listedDate} · {listing.neighborhood}
              </p>
              <h2
                id="property-detail-title"
                className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 [text-wrap:balance] break-words"
              >
                {listing.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1 break-words">{listing.address}</p>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="text-xs font-medium text-slate-500 mb-1">Asking Price</div>
              <div className="text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {currencyFormatter.format(listing.price)}
              </div>
            </div>
          </div>

          {/* Specifications Grid */}
          <div className="py-5 sm:py-6 border-b border-slate-200/80">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Property Specifications</h3>
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-x-5 sm:gap-x-6 gap-y-4">
              {specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <div className="text-xs text-slate-500">{spec.label}</div>
                  <div className="text-sm font-medium text-slate-900 mt-0.5 tabular-nums break-words">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editorial Description & Highlights */}
          <div className="py-5 sm:py-6 border-b border-slate-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7">
              <h3 className="text-sm font-semibold text-slate-900 mb-2.5">Property Overview</h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                {listing.description}
              </p>
            </div>
            <div className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-2.5">Key Features</h3>
              <ul className="space-y-2.5">
                {listing.highlights.map((item) => (
                  <li key={item} className="text-sm text-slate-600 leading-snug flex items-start gap-2.5">
                    <span className="text-[#16324F] font-semibold select-none" aria-hidden="true">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Listing Advisor Contact */}
          <div className="pt-5 sm:pt-6">
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-500">Listing Advisor</div>
                <div className="text-base font-semibold text-slate-900 mt-0.5">
                  {listing.agent.name} · <span className="font-normal text-slate-600">{listing.agent.role}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 mt-2.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{listing.agent.phone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="break-all">{listing.agent.email}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={handleCopyReference}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16324F]" aria-hidden="true" />
                      <span>Copied {listing.referenceCode}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>Copy Reference</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-0 px-4 py-2.5 text-xs font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Back to Listings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
