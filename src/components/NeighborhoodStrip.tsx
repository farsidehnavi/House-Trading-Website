import React from 'react';
import { NEIGHBORHOOD_OPTIONS } from '../data/sampleListings';
import { Neighborhood } from '../types/realEstate';
import { formatPersianNumber } from '../utils/persianFormat';

interface NeighborhoodStripProps {
  selectedNeighborhood: Neighborhood | 'all';
  onSelectNeighborhood: (neighborhood: Neighborhood | 'all') => void;
  listingCounts: Record<Neighborhood, number>;
}

export const NeighborhoodStrip: React.FC<NeighborhoodStripProps> = ({
  selectedNeighborhood,
  onSelectNeighborhood,
  listingCounts,
}) => {
  return (
    <section
      id="neighborhoods"
      aria-label="فهرست محله‌ها"
      className="py-10 sm:py-12 border-t border-slate-200/80 bg-white scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              مناطق تحت پوشش
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-xl">
              برای مشاهده فایل‌های فعال هر منطقه، محله مورد نظر را انتخاب کنید.
            </p>
          </div>
          {selectedNeighborhood !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectNeighborhood('all')}
              className="self-start sm:self-auto min-h-[40px] sm:min-h-0 flex items-center text-xs font-medium text-[#16324F] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              نمایش همه مناطق
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {NEIGHBORHOOD_OPTIONS.map((hood) => {
            const isSelected = selectedNeighborhood === hood.name;
            const count = listingCounts[hood.name] || 0;

            return (
              <button
                key={hood.name}
                type="button"
                onClick={() =>
                  onSelectNeighborhood(isSelected ? 'all' : hood.name)
                }
                aria-pressed={isSelected}
                className={`text-right p-4 sm:p-5 rounded-xl border transition-colors duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-[#16324F] ${
                  isSelected
                    ? 'bg-[#16324F] text-white border-[#16324F]'
                    : 'bg-[#F7F8FA] text-slate-900 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/70'
                }`}
              >
                <div>
                  <div
                    className={`text-xs tabular-nums mb-2 ${
                      isSelected ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {formatPersianNumber(count)} ملک · میانگین {hood.medianPriceLabel}
                  </div>
                  <h3 className="text-base font-semibold leading-snug">{hood.name}</h3>
                  <p
                    className={`text-xs leading-relaxed mt-1.5 ${
                      isSelected ? 'text-slate-200' : 'text-slate-600'
                    }`}
                  >
                    {hood.tagline}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t text-xs font-medium ${
                    isSelected
                      ? 'border-white/15 text-white'
                      : 'border-slate-200/80 text-[#16324F]'
                  }`}
                >
                  {isSelected ? 'فیلتر فعال · کلیک برای لغو' : 'فیلتر این محله'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
