import React, { useMemo, useState } from 'react';
import { HeroIntro } from './components/HeroIntro';
import { ListingCard } from './components/ListingCard';
import { NeighborhoodStrip } from './components/NeighborhoodStrip';
import { PropertyComparisonSection } from './components/PropertyComparisonSection';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SmartAiToolsSection } from './components/SmartAiToolsSection';
import { SmartCalculatorsSection } from './components/SmartCalculatorsSection';
import { TopBar } from './components/TopBar';
import { NEIGHBORHOOD_OPTIONS, SAMPLE_LISTINGS } from './data/sampleListings';
import {
  BudgetRange,
  Neighborhood,
  PropertyListing,
  PropertyType,
  SortOption,
} from './types/realEstate';
import { formatPersianNumber } from './utils/persianFormat';

function matchesBudget(price: number, budget: BudgetRange): boolean {
  switch (budget) {
    case 'under-15b':
      return price < 15_000_000_000;
    case '15b-30b':
      return price >= 15_000_000_000 && price <= 30_000_000_000;
    case '30b-50b':
      return price > 30_000_000_000 && price <= 50_000_000_000;
    case '50b-plus':
      return price > 50_000_000_000;
    case 'any':
    default:
      return true;
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PropertyType | 'all'>('all');
  const [selectedBudget, setSelectedBudget] = useState<BudgetRange>('any');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [comparedIds, setComparedIds] = useState<string[]>([]);

  const neighborhoodCounts = useMemo(() => {
    const counts = {} as Record<Neighborhood, number>;
    for (const hood of NEIGHBORHOOD_OPTIONS) {
      counts[hood.name] = 0;
    }
    for (const item of SAMPLE_LISTINGS) {
      counts[item.neighborhood] = (counts[item.neighborhood] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const results = SAMPLE_LISTINGS.filter((listing) => {
      if (selectedType !== 'all' && listing.type !== selectedType) {
        return false;
      }
      if (selectedNeighborhood !== 'all' && listing.neighborhood !== selectedNeighborhood) {
        return false;
      }
      if (!matchesBudget(listing.price, selectedBudget)) {
        return false;
      }
      if (q) {
        const searchable = [
          listing.title,
          listing.address,
          listing.neighborhood,
          listing.summary,
          listing.description,
          listing.referenceCode,
          listing.zoning,
          ...listing.highlights,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...results].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...results].sort((a, b) => b.price - a.price);
    }
    return results;
  }, [searchQuery, selectedType, selectedBudget, selectedNeighborhood, sortBy]);

  const comparedListings = useMemo(() => {
    return comparedIds
      .map((id) => SAMPLE_LISTINGS.find((item) => item.id === id))
      .filter((item): item is PropertyListing => Boolean(item));
  }, [comparedIds]);

  const selectedIndex = useMemo(() => {
    if (!selectedListingId) return -1;
    return filteredListings.findIndex((item) => item.id === selectedListingId);
  }, [filteredListings, selectedListingId]);

  const activeListing: PropertyListing | null = useMemo(() => {
    if (!selectedListingId) return null;
    return SAMPLE_LISTINGS.find((item) => item.id === selectedListingId) ?? null;
  }, [selectedListingId]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedBudget('any');
    setSelectedNeighborhood('all');
    setSortBy('newest');
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNeighborhoodSelect = (hood: Neighborhood | 'all') => {
    setSelectedNeighborhood(hood);
    if (hood !== 'all') {
      scrollToSection('listings');
    }
  };

  const handleToggleCompare = (listing: PropertyListing) => {
    setComparedIds((prev) => {
      if (prev.includes(listing.id)) {
        return prev.filter((id) => id !== listing.id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, listing.id];
    });
  };

  const handleLoadSamplePair = () => {
    setComparedIds([
      'mercer-sky-residence',
      'cedar-ridge-house',
      'harborview-brick-terrace',
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900 overflow-x-clip">
      <TopBar onExploreListings={() => scrollToSection('search')} />

      <main className="flex-1">
        <HeroIntro onBrowseClick={() => scrollToSection('search')} />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedType={selectedType}
          onTypeChange={setSelectedType}
          selectedBudget={selectedBudget}
          onBudgetChange={setSelectedBudget}
          selectedNeighborhood={selectedNeighborhood}
          onNeighborhoodChange={setSelectedNeighborhood}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={SAMPLE_LISTINGS.length}
          filteredCount={filteredListings.length}
          onResetFilters={handleResetFilters}
        />

        {/* Latest Listings Section */}
        <section id="listings" aria-label="آخرین آگهی‌های ملک" className="pt-3 sm:pt-4 pb-12 sm:pb-16 scroll-mt-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-7">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  آخرین آگهی‌های ملک
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  برای مشاهده مشخصات فنی، نقشه محله و اطلاعات تماس مشاور، روی هر کارت کلیک کنید.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {comparedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToSection('comparison')}
                    className="text-xs font-semibold text-[#16324F] hover:underline underline-offset-4 cursor-pointer tabular-nums"
                  >
                    مشاهده جدول مقایسه ({formatPersianNumber(comparedIds.length)} از ۳)
                  </button>
                )}
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {formatPersianNumber(filteredListings.length)} ملک منطبق با جستجو
                </span>
              </div>
            </div>

            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    onSelect={(item) => setSelectedListingId(item.id)}
                    isCompared={comparedIds.includes(listing.id)}
                    onToggleCompare={handleToggleCompare}
                    compareFull={comparedIds.length >= 3}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200/90 rounded-xl p-10 text-center max-w-lg mx-auto">
                <h3 className="text-base font-semibold text-slate-900">
                  ملکی با فیلترهای انتخابی شما یافت نشد
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  بازه بودجه را تغییر دهید، عبارت جستجو را پاک کنید یا همه انواع ملک را مشاهده نمایید.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 px-4 py-2.5 text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors cursor-pointer"
                >
                  پاک کردن همه فیلترها
                </button>
              </div>
            )}
          </div>
        </section>

        <PropertyComparisonSection
          comparedListings={comparedListings}
          onRemove={(id) => setComparedIds((prev) => prev.filter((item) => item !== id))}
          onClearAll={() => setComparedIds([])}
          onSelectListing={(item) => setSelectedListingId(item.id)}
          onLoadSamplePair={handleLoadSamplePair}
        />

        <NeighborhoodStrip
          selectedNeighborhood={selectedNeighborhood}
          onSelectNeighborhood={handleNeighborhoodSelect}
          listingCounts={neighborhoodCounts}
        />

        <SmartCalculatorsSection />

        <SmartAiToolsSection onSelectListing={(item) => setSelectedListingId(item.id)} />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 bg-[#F7F8FA] py-6 sm:py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-800">گروه املاک کسترل</span>
            <span aria-hidden="true">·</span>
            <span>تهران، خیابان فرشته، پلاک ۴۱۰، طبقه سوم · تلفن: ۰۲۱-۲۲۶۴۸۱۰۰</span>
          </div>
          <div>سامانه معرفی املاک، دستیار هوشمند و محاسبه‌گرهای تخصصی (نسخه نمونه)</div>
        </div>
      </footer>

      <PropertyDetailModal
        listing={activeListing}
        onClose={() => setSelectedListingId(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredListings.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedListingId(filteredListings[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredListings.length - 1) {
            setSelectedListingId(filteredListings[selectedIndex + 1].id);
          }
        }}
        isCompared={activeListing ? comparedIds.includes(activeListing.id) : false}
        onToggleCompare={handleToggleCompare}
        compareFull={comparedIds.length >= 3}
      />
    </div>
  );
}
