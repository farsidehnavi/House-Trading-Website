import React, { useEffect, useMemo, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { HeroIntro } from './components/HeroIntro';
import { LegalChatbotWidget } from './components/LegalChatbotWidget';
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

const COMPARED_STORAGE_KEY = 'kestrel_compared_ids_v1';
const VALID_LISTING_IDS = new Set(SAMPLE_LISTINGS.map((item) => item.id));
const VALID_NEIGHBORHOODS = new Set<string>(NEIGHBORHOOD_OPTIONS.map((item) => item.name));

function loadInitialComparedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPARED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((id): id is string => typeof id === 'string' && VALID_LISTING_IDS.has(id))
      .slice(0, 3);
  } catch {
    return [];
  }
}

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
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PropertyType | 'all'>('all');
  const [selectedBudget, setSelectedBudget] = useState<BudgetRange>('any');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | 'all'>(() => {
    const param = searchParams.get('neighborhood');
    return param && VALID_NEIGHBORHOODS.has(param) ? (param as Neighborhood) : 'all';
  });
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [comparedIds, setComparedIds] = useState<string[]>(loadInitialComparedIds);

  // Persist compare selections across route transitions and page reloads
  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARED_STORAGE_KEY, JSON.stringify(comparedIds));
    } catch {
      // Storage unavailable (private mode, quota, etc.)
    }
  }, [comparedIds]);

  // Sync neighborhood query parameter on Home page
  useEffect(() => {
    if (location.pathname !== '/') return;
    const param = searchParams.get('neighborhood');
    if (param && VALID_NEIGHBORHOODS.has(param)) {
      setSelectedNeighborhood(param as Neighborhood);
    }
  }, [location.pathname, searchParams]);

  // Scroll cleanly on route changes
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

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

  const neighborhoodPageListings = useMemo(() => {
    if (selectedNeighborhood === 'all') return SAMPLE_LISTINGS;
    return SAMPLE_LISTINGS.filter((item) => item.neighborhood === selectedNeighborhood);
  }, [selectedNeighborhood]);

  const comparedListings = useMemo(() => {
    return comparedIds
      .map((id) => SAMPLE_LISTINGS.find((item) => item.id === id))
      .filter((item): item is PropertyListing => Boolean(item));
  }, [comparedIds]);

  const modalPool = useMemo(() => {
    if (location.pathname === '/comparison' && comparedListings.length > 0) {
      return comparedListings;
    }
    if (location.pathname === '/neighborhoods') {
      return neighborhoodPageListings;
    }
    return filteredListings;
  }, [location.pathname, comparedListings, neighborhoodPageListings, filteredListings]);

  const selectedIndex = useMemo(() => {
    if (!selectedListingId) return -1;
    return modalPool.findIndex((item) => item.id === selectedListingId);
  }, [modalPool, selectedListingId]);

  const activeListing: PropertyListing | null = useMemo(() => {
    if (!selectedListingId) return null;
    return SAMPLE_LISTINGS.find((item) => item.id === selectedListingId) ?? null;
  }, [selectedListingId]);

  const handleNeighborhoodChange = (hood: Neighborhood | 'all') => {
    setSelectedNeighborhood(hood);
    if (location.pathname === '/') {
      const next = new URLSearchParams(searchParams);
      if (hood === 'all') {
        next.delete('neighborhood');
      } else {
        next.set('neighborhood', hood);
      }
      setSearchParams(next, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedBudget('any');
    setSelectedNeighborhood('all');
    setSortBy('newest');
    if (location.pathname === '/' && searchParams.has('neighborhood')) {
      const next = new URLSearchParams(searchParams);
      next.delete('neighborhood');
      setSearchParams(next, { replace: true });
    }
  };

  const handleExploreListings = () => {
    if (location.pathname === '/') {
      document.getElementById('search')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/#search');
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
      <TopBar onExploreListings={handleExploreListings} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HeroIntro onBrowseClick={handleExploreListings} />

                <SearchFilterBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedType={selectedType}
                  onTypeChange={setSelectedType}
                  selectedBudget={selectedBudget}
                  onBudgetChange={setSelectedBudget}
                  selectedNeighborhood={selectedNeighborhood}
                  onNeighborhoodChange={handleNeighborhoodChange}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  totalCount={SAMPLE_LISTINGS.length}
                  filteredCount={filteredListings.length}
                  onResetFilters={handleResetFilters}
                />

                {/* Latest Listings Section */}
                <section
                  id="listings"
                  aria-label="آخرین آگهی‌های ملک"
                  className="pt-3 sm:pt-4 pb-16 scroll-mt-20"
                >
                  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-7">
                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                          آخرین آگهی‌های ملک
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                          برای مشاهده مشخصات فنی، نقشه محله و اطلاعات تماس مشاور، روی «مشاهده جزئیات» کلیک کنید.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        {comparedIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => navigate('/comparison')}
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
              </>
            }
          />

          <Route
            path="/comparison"
            element={
              <PropertyComparisonSection
                comparedListings={comparedListings}
                onRemove={(id) => setComparedIds((prev) => prev.filter((item) => item !== id))}
                onClearAll={() => setComparedIds([])}
                onSelectListing={(item) => setSelectedListingId(item.id)}
                onLoadSamplePair={handleLoadSamplePair}
                onBrowseListings={() => navigate('/#listings')}
              />
            }
          />

          <Route path="/calculators" element={<SmartCalculatorsSection />} />

          <Route
            path="/ai-tools"
            element={<SmartAiToolsSection onSelectListing={(item) => setSelectedListingId(item.id)} />}
          />

          <Route
            path="/neighborhoods"
            element={
              <>
                <NeighborhoodStrip
                  selectedNeighborhood={selectedNeighborhood}
                  onSelectNeighborhood={(hood) => setSelectedNeighborhood(hood)}
                  listingCounts={neighborhoodCounts}
                />

                <section
                  aria-label="املاک محله انتخابی"
                  className="py-10 sm:py-12 bg-[#F7F8FA] border-t border-slate-200/80"
                >
                  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                          {selectedNeighborhood === 'all'
                            ? 'همه فایل‌های فعال در مناطق پنج‌گانه'
                            : `فایل‌های فعال در ${selectedNeighborhood}`}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                          {formatPersianNumber(neighborhoodPageListings.length)} ملک موجود برای بررسی جزئیات یا مقایسه
                        </p>
                      </div>
                      {selectedNeighborhood !== 'all' && (
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/?neighborhood=${encodeURIComponent(selectedNeighborhood)}#listings`)
                          }
                          className="self-start sm:self-auto text-xs font-semibold text-[#16324F] hover:underline underline-offset-4 cursor-pointer"
                        >
                          جستجوی پیشرفته در {selectedNeighborhood}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {neighborhoodPageListings.map((listing) => (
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
                  </div>
                </section>
              </>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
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
        hasNext={selectedIndex >= 0 && selectedIndex < modalPool.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedListingId(modalPool[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < modalPool.length - 1) {
            setSelectedListingId(modalPool[selectedIndex + 1].id);
          }
        }}
        isCompared={activeListing ? comparedIds.includes(activeListing.id) : false}
        onToggleCompare={handleToggleCompare}
        compareFull={comparedIds.length >= 3}
      />

      {/* Persistent Floating Legal & Municipal Consultation Chatbot */}
      <LegalChatbotWidget />
    </div>
  );
}
