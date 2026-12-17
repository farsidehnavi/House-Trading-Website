import React, { useMemo, useState } from 'react';
import { HeroIntro } from './components/HeroIntro';
import { ListingCard } from './components/ListingCard';
import { NeighborhoodStrip } from './components/NeighborhoodStrip';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { SearchFilterBar } from './components/SearchFilterBar';
import { TopBar } from './components/TopBar';
import { NEIGHBORHOOD_OPTIONS, SAMPLE_LISTINGS } from './data/sampleListings';
import {
  BudgetRange,
  Neighborhood,
  PropertyListing,
  PropertyType,
  SortOption,
} from './types/realEstate';

function matchesBudget(price: number, budget: BudgetRange): boolean {
  switch (budget) {
    case 'under-500k':
      return price < 500000;
    case '500k-1m':
      return price >= 500000 && price <= 1000000;
    case '1m-1.5m':
      return price > 1000000 && price <= 1500000;
    case '1.5m-plus':
      return price > 1500000;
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
        <section id="listings" aria-label="Latest Listings" className="pt-3 sm:pt-4 pb-12 sm:pb-16 scroll-mt-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-7">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-slate-900">
                  Latest Listings
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Select any property card to inspect specifications, floor area, and advisor contact details.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                {filteredListings.length}{' '}
                {filteredListings.length === 1 ? 'property' : 'properties'} matched
              </span>
            </div>

            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    onSelect={(item) => setSelectedListingId(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200/90 rounded-xl p-10 text-center max-w-lg mx-auto">
                <h3 className="text-base font-semibold text-slate-900">
                  No properties match your current filters
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  Try widening your budget range, clearing the search query, or viewing all property types.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 px-4 py-2.5 text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </section>

        <NeighborhoodStrip
          selectedNeighborhood={selectedNeighborhood}
          onSelectNeighborhood={handleNeighborhoodSelect}
          listingCounts={neighborhoodCounts}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 bg-[#F7F8FA] py-6 sm:py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-800">Kestrel Realty Group</span>
            <span aria-hidden="true">·</span>
            <span>410 Alder Street, Suite 300 · (503) 555-0100</span>
          </div>
          <div>Sample real estate catalog · Built for review</div>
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
      />
    </div>
  );
}
