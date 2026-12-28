import React from 'react';
import { motion } from 'motion/react';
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
      className="pt-6 sm:pt-8 pb-8 scroll-mt-20"
    >
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              مناطق تحت پوشش
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-xl">
              برای مشاهده فایل‌های فعال هر منطقه، محله مورد نظر را انتخاب کنید.
            </p>
          </div>
          {selectedNeighborhood !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectNeighborhood('all')}
              className="self-start sm:self-auto min-h-[38px] px-3.5 rounded-xl glass-subtle text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-white/80 dark:hover:bg-white/15 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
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
              <motion.button
                key={hood.name}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                onClick={() => onSelectNeighborhood(isSelected ? 'all' : hood.name)}
                aria-pressed={isSelected}
                className={`text-right p-4 sm:p-5 rounded-[22px] border transition-all duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-blue-500 ${
                  isSelected
                    ? 'bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white border-white/30 shadow-xl shadow-indigo-600/30'
                    : 'glass-panel text-slate-900 dark:text-white hover:border-blue-400/50 dark:hover:border-sky-400/40'
                }`}
              >
                <div>
                  <div
                    className={`text-xs tabular-nums mb-2 ${
                      isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {formatPersianNumber(count)} ملک · میانگین {hood.medianPriceLabel}
                  </div>
                  <h2 className="text-base font-bold leading-snug">{hood.name}</h2>
                  <p
                    className={`text-xs leading-relaxed mt-1.5 ${
                      isSelected ? 'text-blue-50/95' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {hood.tagline}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t text-xs font-semibold ${
                    isSelected
                      ? 'border-white/25 text-white'
                      : 'border-slate-900/[0.08] dark:border-white/[0.1] text-blue-700 dark:text-sky-300'
                  }`}
                >
                  {isSelected ? 'فیلتر فعال · کلیک برای لغو' : 'فیلتر این محله'}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
