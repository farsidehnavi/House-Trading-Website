import React from 'react';
import { Search, RotateCcw, X } from 'lucide-react';
import { BudgetRange, Neighborhood, PropertyType, SortOption } from '../types/realEstate';
import { NEIGHBORHOOD_OPTIONS, PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { formatPersianNumber } from '../utils/persianFormat';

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
    <section id="search" aria-label="جستجو و فیلتر املاک" className="pt-4 pb-6 scroll-mt-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-6">
          {/* Top Row: Search input + Neighborhood + Budget */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">
            <div className="md:col-span-6">
              <label htmlFor="property-search" className="block text-xs font-medium text-slate-600 mb-1.5">
                جستجوی ملک
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="property-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="جستجو بر اساس عنوان، خیابان، محله یا امکانات..."
                  className="w-full h-11 pr-10 pl-10 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] focus:ring-2 focus:ring-[#16324F]/15 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="پاک کردن متن جستجو"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="neighborhood-filter" className="block text-xs font-medium text-slate-600 mb-1.5">
                محله و منطقه
              </label>
              <select
                id="neighborhood-filter"
                value={selectedNeighborhood}
                onChange={(e) => onNeighborhoodChange(e.target.value as Neighborhood | 'all')}
                className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] focus:ring-2 focus:ring-[#16324F]/15 transition-colors cursor-pointer"
              >
                <option value="all">همه محله‌ها</option>
                {NEIGHBORHOOD_OPTIONS.map((hood) => (
                  <option key={hood.name} value={hood.name}>
                    {hood.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="budget-filter" className="block text-xs font-medium text-slate-600 mb-1.5">
                قیمت / بودجه
              </label>
              <select
                id="budget-filter"
                value={selectedBudget}
                onChange={(e) => onBudgetChange(e.target.value as BudgetRange)}
                className="w-full h-11 px-3.5 text-base sm:text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#16324F] focus:ring-2 focus:ring-[#16324F]/15 transition-colors cursor-pointer"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Middle Row: Property Type segmented controls + Sort */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                نوع ملک
              </span>
              <div
                role="group"
                aria-label="فیلتر نوع ملک"
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto"
              >
                {PROPERTY_TYPE_TABS.map((tab) => {
                  const isActive = selectedType === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => onTypeChange(tab.value)}
                      aria-pressed={isActive}
                      className={`min-h-[40px] sm:min-h-[36px] px-3 sm:px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#16324F] ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 w-full lg:w-auto">
              <label htmlFor="sort-listings" className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
                مرتب‌سازی
              </label>
              <select
                id="sort-listings"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="flex-1 sm:flex-none h-10 sm:h-9 px-3 text-sm sm:text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#16324F] cursor-pointer"
              >
                <option value="newest">جدیدترین آگهی‌ها</option>
                <option value="price-asc">ارزان‌ترین به گران‌ترین</option>
                <option value="price-desc">گران‌ترین به ارزان‌ترین</option>
              </select>
            </div>
          </div>

          {/* Bottom Summary Bar */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 tabular-nums">
              نمایش <span className="font-semibold text-slate-900">{formatPersianNumber(filteredCount)}</span> از{' '}
              <span className="font-semibold text-slate-900">{formatPersianNumber(totalCount)}</span> ملک برگزیده
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#16324F] hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
