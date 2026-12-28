import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { NEIGHBORHOOD_OPTIONS, PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { BudgetRange, Neighborhood, PropertyType, SortOption } from '../types/realEstate';
import { formatPersianNumber } from '../utils/persianFormat';
import { SegmentedControl } from './SegmentedControl';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedType: PropertyType | 'all';
  onTypeChange: (value: PropertyType | 'all') => void;
  selectedBudget: BudgetRange;
  onBudgetChange: (value: BudgetRange) => void;
  selectedNeighborhood: Neighborhood | 'all';
  onNeighborhoodChange: (value: Neighborhood | 'all') => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  totalCount: number;
  filteredCount: number;
  onResetFilters: () => void;
}

const PROPERTY_TYPE_TABS: Array<{ value: PropertyType | 'all'; label: string }> = [
  { value: 'all', label: 'همه املاک' },
  { value: 'apartment', label: PROPERTY_TYPE_LABELS.apartment },
  { value: 'house', label: PROPERTY_TYPE_LABELS.house },
  { value: 'land', label: PROPERTY_TYPE_LABELS.land },
  { value: 'commercial', label: PROPERTY_TYPE_LABELS.commercial },
];

const BUDGET_OPTIONS: Array<{ value: BudgetRange; label: string }> = [
  { value: 'any', label: 'همه بودجه‌ها' },
  { value: 'under-15b', label: 'تا ۱۵ میلیارد تومان' },
  { value: '15b-30b', label: '۱۵ تا ۳۰ میلیارد تومان' },
  { value: '30b-50b', label: '۳۰ تا ۵۰ میلیارد تومان' },
  { value: '50b-plus', label: 'بالای ۵۰ میلیارد تومان' },
];

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedBudget,
  onBudgetChange,
  selectedNeighborhood,
  onNeighborhoodChange,
  sortBy,
  onSortChange,
  totalCount,
  filteredCount,
  onResetFilters,
}) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedType !== 'all' ||
    selectedBudget !== 'any' ||
    selectedNeighborhood !== 'all' ||
    sortBy !== 'newest';

  return (
    <section id="search" aria-label="جستجو و فیلتر املاک" className="pt-5 pb-6 scroll-mt-20">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[24px] p-4 sm:p-6">
          {/* Top Row: Search input + Neighborhood + Budget */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
            <div className="md:col-span-6">
              <label
                htmlFor="property-search"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                جستجوی ملک
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="property-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="جستجو بر اساس عنوان، خیابان، محله یا امکانات..."
                  className="glass-input w-full h-11 pr-10 pl-10 text-base sm:text-sm rounded-xl"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن متن جستجو"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-900/10 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="neighborhood-filter"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                محله و منطقه
              </label>
              <select
                id="neighborhood-filter"
                value={selectedNeighborhood}
                onChange={(e) => onNeighborhoodChange(e.target.value as Neighborhood | 'all')}
                className="glass-input w-full h-11 px-3.5 text-base sm:text-sm rounded-xl cursor-pointer"
              >
                <option value="all" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">
                  همه محله‌ها
                </option>
                {NEIGHBORHOOD_OPTIONS.map((hood) => (
                  <option
                    key={hood.name}
                    value={hood.name}
                    className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                  >
                    {hood.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="budget-filter"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                قیمت / بودجه
              </label>
              <select
                id="budget-filter"
                value={selectedBudget}
                onChange={(e) => onBudgetChange(e.target.value as BudgetRange)}
                className="glass-input w-full h-11 px-3.5 text-base sm:text-sm rounded-xl cursor-pointer"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Middle Row: macOS Segmented Control + Sort */}
          <div className="mt-4 pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                نوع ملک
              </span>
              <SegmentedControl
                options={PROPERTY_TYPE_TABS}
                value={selectedType}
                onChange={onTypeChange}
                layoutId="search-property-type-pill"
                ariaLabel="فیلتر نوع ملک"
                fullWidthOnMobile
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 w-full lg:w-auto">
              <label
                htmlFor="sort-listings"
                className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
              >
                مرتب‌سازی
              </label>
              <select
                id="sort-listings"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="glass-input flex-1 sm:flex-none h-10 sm:h-9 px-3 text-sm sm:text-xs font-medium rounded-xl cursor-pointer"
              >
                <option value="newest" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">
                  جدیدترین آگهی‌ها
                </option>
                <option value="price-asc" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">
                  ارزان‌ترین به گران‌ترین
                </option>
                <option value="price-desc" className="text-slate-900 bg-white dark:text-slate-100 dark:bg-slate-900">
                  گران‌ترین به ارزان‌ترین
                </option>
              </select>
            </div>
          </div>

          {/* Bottom Summary Bar */}
          <div className="mt-4 pt-3 border-t border-slate-900/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              نمایش{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {formatPersianNumber(filteredCount)}
              </span>{' '}
              از{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {formatPersianNumber(totalCount)}
              </span>{' '}
              ملک برگزیده
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-blue-500/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>پاک کردن فیلترها</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
