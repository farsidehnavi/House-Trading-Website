import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { GROUP_METRICS, HERO_SHOWCASE_IMAGE } from '../data/sampleListings';
import { PropertyMedia } from './PropertyMedia';

interface HeroIntroProps {
  onBrowseClick: () => void;
}

export const HeroIntro: React.FC<HeroIntroProps> = ({ onBrowseClick }) => {
  return (
    <section id="about" className="pt-6 sm:pt-12 pb-6">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-6 sm:gap-8 lg:gap-12">
          {/* Left Column: Group Introduction */}
          <div className="lg:col-span-6 flex flex-col justify-center py-1 sm:py-2 lg:py-6">
            <p className="text-xs sm:text-sm font-medium text-[#16324F] tracking-tight mb-2.5 sm:mb-3">
              Independent Property Advisory · Est. 2012
            </p>
            <h1 className="font-display text-[clamp(1.875rem,4.5vw,3.35rem)] leading-[1.1] font-medium tracking-tight text-slate-900 [text-wrap:balance] mb-4 sm:mb-5">
              Curated spaces for living, building, and local commerce.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-xl mb-6 sm:mb-7">
              Kestrel Realty Group represents thoughtfully sited apartments, detached residences, surveyed land parcels, and street-level commercial suites across five metro districts. Filter active inventory by property type, budget, or neighborhood below.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onBrowseClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16324F]"
              >
                <span>Browse Latest Listings</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#neighborhoods"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Explore 5 Districts
              </a>
            </div>
          </div>

          {/* Right Column: Architectural Residence Visual */}
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[190px] sm:min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100">
              <PropertyMedia
                imageUrl={HERO_SHOWCASE_IMAGE}
                imageAlt="Contemporary glass, limestone, and cedar luxury residence represented by Kestrel Realty Group"
                title="Kestrel Flagship Residence"
                referenceCode="KR-PORTFOLIO"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Market Snapshot */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 sm:gap-6 border-t border-b border-slate-200/90 py-5 sm:py-6">
          {GROUP_METRICS.map((metric) => (
            <div key={metric.label} className="min-w-0">
              <div className="text-xs font-medium text-slate-500 mb-1">{metric.label}</div>
              <div className="text-base sm:text-xl font-semibold text-slate-900 tabular-nums">
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
