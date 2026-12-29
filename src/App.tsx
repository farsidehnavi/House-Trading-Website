import React, { useEffect, useMemo, useState } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AccountPage } from './components/AccountPage';
import { HeroIntro } from './components/HeroIntro';
import { LegalChatbotWidget } from './components/LegalChatbotWidget';
import { CardOriginRect, ListingCard } from './components/ListingCard';
import { MacDock } from './components/MacDock';
import { NeighborhoodStrip } from './components/NeighborhoodStrip';
import { PropertyComparisonSection } from './components/PropertyComparisonSection';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { PropertyMapPage } from './components/PropertyMapPage';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SmartAiToolsSection } from './components/SmartAiToolsSection';
import { SmartCalculatorsSection } from './components/SmartCalculatorsSection';
import { SpotlightSearch } from './components/SpotlightSearch';
import { TopBar } from './components/TopBar';
import { AppStoreProvider, useAppStore } from './context/AppStoreContext';
import { NEIGHBORHOOD_OPTIONS } from './data/sampleListings';
import { useDayNightMode } from './hooks/useDayNightMode';
import {
  BudgetRange,
  Neighborhood,
  PropertyListing,
  PropertyType,
  SortOption,
} from './types/realEstate';
import { formatPersianNumber } from './utils/persianFormat';

const COMPARED_STORAGE_KEY = 'kestrel_compared_ids_v1';
const VALID_NEIGHBORHOODS = new Set<string>(NEIGHBORHOOD_OPTIONS.map((item) => item.name));

function loadInitialComparedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPARED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((id): id is string => typeof id === 'string')
      .slice(0, 3);
  } catch {
    return [];
  }
}

function matchesBudget(price: number, budget: BudgetRange): boolean {
  switch (budget) {
    case 'under-10b':
      return price < 10_000_000_000;
    case '10b-20b':
      return price >= 10_000_000_000 && price <= 20_000_000_000;
    case '20b-35b':
      return price > 20_000_000_000 && price <= 35_000_000_000;
    case '35b-plus':
      return price > 35_000_000_000;
    case 'any':
    default:
      return true;
  }
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const timeMode = useDayNightMode();
  const { visibleListings, favoriteIds, toggleFavorite, incrementListingView } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PropertyType | 'all'>('all');
  const [selectedBudget, setSelectedBudget] = useState<BudgetRange>('any');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | 'all'>(() => {
    const param = searchParams.get('neighborhood');
    return param && VALID_NEIGHBORHOODS.has(param) ? (param as Neighborhood) : 'all';
  });
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [modalOriginRect, setModalOriginRect] = useState<CardOriginRect | null>(null);
  const [comparedIds, setComparedIds] = useState<string[]>(loadInitialComparedIds);

  // macOS Spotlight & Dock-controlled chatbot window states
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for Spotlight Search
  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  // Persist compare selections across route transitions and page reloads
  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARED_STORAGE_KEY, JSON.stringify(comparedIds));
    } catch {
      // Storage unavailable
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
      }, 120);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  const neighborhoodCounts = useMemo(() => {
    const counts = {} as Record<Neighborhood, number>;
    for (const hood of NEIGHBORHOOD_OPTIONS) {
      counts[hood.name] = 0;
    }
    for (const item of visibleListings) {
      counts[item.neighborhood] = (counts[item.neighborhood] || 0) + 1;
    }
    return counts;
  }, [visibleListings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const results = visibleListings.filter((listing) => {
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
  }, [visibleListings, searchQuery, selectedType, selectedBudget, selectedNeighborhood, sortBy]);

  const neighborhoodPageListings = useMemo(() => {
    if (selectedNeighborhood === 'all') return visibleListings;
    return visibleListings.filter((item) => item.neighborhood === selectedNeighborhood);
  }, [visibleListings, selectedNeighborhood]);

  const visibleIdSet = useMemo(
    () => new Set(visibleListings.map((item) => item.id)),
    [visibleListings]
  );

  // Drop IDs from compare selection if they are no longer visible to the current user role
  useEffect(() => {
    setComparedIds((prev) => {
      const next = prev.filter((id) => visibleIdSet.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [visibleIdSet]);

  const comparedListings = useMemo(() => {
    return comparedIds
      .map((id) => visibleListings.find((item) => item.id === id))
      .filter((item): item is PropertyListing => Boolean(item));
  }, [comparedIds, visibleListings]);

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
    return visibleListings.find((item) => item.id === selectedListingId) ?? null;
  }, [selectedListingId, visibleListings]);

  const openListingDetails = (listing: PropertyListing, originRect?: CardOriginRect) => {
    setModalOriginRect(originRect ?? null);
    setSelectedListingId(listing.id);
    incrementListingView(listing.id);
  };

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
    const sampleIds = ['isf-jolfa-sky', 'isf-mardavij-villa', 'isf-moshtagh-terrace'].filter(
      (id) => visibleIdSet.has(id)
    );
    setComparedIds(
      sampleIds.length > 0 ? sampleIds : visibleListings.slice(0, 3).map((item) => item.id)
    );
  };

  const handleToggleChat = () => {
    if (isChatOpen) {
      setIsChatOpen(false);
      setIsChatMinimized(true);
    } else {
      setIsChatOpen(true);
      setIsChatMinimized(false);
    }
  };

  const handleCloseChat = () => {
    setIsChatOpen(false);
    setIsChatMinimized(false);
  };

  const handleMinimizeChat = () => {
    setIsChatOpen(false);
    setIsChatMinimized(true);
  };

  const pageTransition = {
    initial: { opacity: 0, y: 18, scale: 0.99 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -10, scale: 0.99 },
    transition: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.72 },
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Persistent Soft Gradient Wallpaper synced with Day/Night */}
      <div className="macos-wallpaper" aria-hidden="true" />

      <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100 overflow-x-clip">
        <TopBar onOpenSpotlight={() => setIsSpotlightOpen(true)} />

        <main className="flex-1 pb-24 md:pb-28">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <motion.div {...pageTransition}>
                    <HeroIntro onBrowseClick={handleExploreListings} timeMode={timeMode} />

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
                      totalCount={visibleListings.length}
                      filteredCount={filteredListings.length}
                      onResetFilters={handleResetFilters}
                    />

                    {/* Latest Listings Section */}
                    <section
                      id="listings"
                      aria-label="آخرین آگهی‌های ملک"
                      className="pt-3 sm:pt-4 pb-8 scroll-mt-20"
                    >
                      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-7">
                          <div>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                              آخرین آگهی‌های ملک
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                              برای مشاهده مشخصات فنی، نقشه محله و اطلاعات تماس مشاور، روی «مشاهده جزئیات» کلیک کنید.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {comparedIds.length > 0 && (
                              <button
                                type="button"
                                onClick={() => navigate('/comparison')}
                                className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer tabular-nums"
                              >
                                مشاهده جدول مقایسه ({formatPersianNumber(comparedIds.length)} از ۳)
                              </button>
                            )}
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                              {formatPersianNumber(filteredListings.length)} ملک منطبق با جستجو
                            </span>
                          </div>
                        </div>

                        {filteredListings.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                            {filteredListings.map((listing) => (
                              <ListingCard
                                key={listing.id}
                                listing={listing}
                                onSelect={openListingDetails}
                                isCompared={comparedIds.includes(listing.id)}
                                onToggleCompare={handleToggleCompare}
                                compareFull={comparedIds.length >= 3}
                                isFavorite={favoriteIds.includes(listing.id)}
                                onToggleFavorite={toggleFavorite}
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="glass-panel rounded-[24px] p-10 text-center max-w-lg mx-auto">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              ملکی با فیلترهای انتخابی شما یافت نشد
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                              بازه بودجه را تغییر دهید، عبارت جستجو را پاک کنید یا همه انواع ملک را مشاهده نمایید.
                            </p>
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="mac-btn-primary mt-5 px-5 py-2.5 text-sm font-semibold rounded-xl cursor-pointer"
                            >
                              پاک کردن همه فیلترها
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  </motion.div>
                }
              />

              <Route
                path="/comparison"
                element={
                  <motion.div {...pageTransition}>
                    <PropertyComparisonSection
                      comparedListings={comparedListings}
                      onRemove={(id) =>
                        setComparedIds((prev) => prev.filter((item) => item !== id))
                      }
                      onClearAll={() => setComparedIds([])}
                      onSelectListing={openListingDetails}
                      onLoadSamplePair={handleLoadSamplePair}
                      onBrowseListings={() => navigate('/#listings')}
                    />
                  </motion.div>
                }
              />

              <Route
                path="/calculators"
                element={
                  <motion.div {...pageTransition}>
                    <SmartCalculatorsSection />
                  </motion.div>
                }
              />

              <Route
                path="/map"
                element={
                  <motion.div {...pageTransition}>
                    <PropertyMapPage onSelectListing={openListingDetails} />
                  </motion.div>
                }
              />

              <Route
                path="/account"
                element={
                  <motion.div {...pageTransition}>
                    <AccountPage onSelectListing={openListingDetails} />
                  </motion.div>
                }
              />

              <Route
                path="/ai-tools"
                element={
                  <motion.div {...pageTransition}>
                    <SmartAiToolsSection
                      listings={visibleListings}
                      onSelectListing={openListingDetails}
                    />
                  </motion.div>
                }
              />

              <Route
                path="/neighborhoods"
                element={
                  <motion.div {...pageTransition}>
                    <NeighborhoodStrip
                      selectedNeighborhood={selectedNeighborhood}
                      onSelectNeighborhood={(hood) => setSelectedNeighborhood(hood)}
                      listingCounts={neighborhoodCounts}
                    />

                    <section aria-label="املاک محله انتخابی" className="pb-8">
                      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                          <div>
                            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                              {selectedNeighborhood === 'all'
                                ? 'همه فایل‌های فعال در مناطق پنج‌گانه اصفهان'
                                : `فایل‌های فعال در ${selectedNeighborhood}`}
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                              {formatPersianNumber(neighborhoodPageListings.length)} ملک موجود برای بررسی جزئیات یا مقایسه
                            </p>
                          </div>
                          {selectedNeighborhood !== 'all' && (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/?neighborhood=${encodeURIComponent(selectedNeighborhood)}#listings`
                                )
                              }
                              className="self-start sm:self-auto text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
                            >
                              جستجوی پیشرفته در {selectedNeighborhood}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                          {neighborhoodPageListings.map((listing) => (
                            <ListingCard
                              key={listing.id}
                              listing={listing}
                              onSelect={openListingDetails}
                              isCompared={comparedIds.includes(listing.id)}
                              onToggleCompare={handleToggleCompare}
                              compareFull={comparedIds.length >= 3}
                              isFavorite={favoriteIds.includes(listing.id)}
                              onToggleFavorite={toggleFavorite}
                            />
                          ))}
                        </div>
                      </div>
                    </section>
                  </motion.div>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>

        {/* Quiet Glass Footer */}
        <footer className="pb-24 md:pb-24 px-3 sm:px-6 lg:px-8">
          <div className="max-w-[1280px] mx-auto glass-subtle rounded-2xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
              >
                <img
                  src="/logo/kestrel-icon.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-6 h-6 shrink-0"
                />
                <span className="font-display font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  گروه املاک کسترل
                </span>
              </Link>
              <span aria-hidden="true">·</span>
              <span>اصفهان، چهارباغ بالا، مجتمع کوثر، طبقه سوم · تلفن: ۰۳۱-۳۶۲۸۴۱۰۰</span>
            </div>
            <div>سامانه فروش املاک اصفهان، نقشه تعاملی، دستیار هوشمند و محاسبه‌گرهای تخصصی</div>
          </div>
        </footer>

        {/* Bottom macOS Dock (Desktop) / Tab Bar (Mobile) */}
        <MacDock
          comparedCount={comparedIds.length}
          isChatOpen={isChatOpen}
          isChatMinimized={isChatMinimized}
          onToggleChat={handleToggleChat}
          onOpenSpotlight={() => setIsSpotlightOpen(true)}
        />

        {/* Ctrl/Cmd+K Spotlight Search */}
        <SpotlightSearch
          isOpen={isSpotlightOpen}
          onClose={() => setIsSpotlightOpen(false)}
          listings={visibleListings}
          onSelectListing={(item) => openListingDetails(item)}
          onOpenChat={() => {
            setIsChatOpen(true);
            setIsChatMinimized(false);
          }}
          onLoadSampleCompare={handleLoadSamplePair}
        />

        {/* Property Details macOS Window Modal */}
        <PropertyDetailModal
          listing={activeListing}
          originRect={modalOriginRect}
          onClose={() => setSelectedListingId(null)}
          hasPrev={selectedIndex > 0}
          hasNext={selectedIndex >= 0 && selectedIndex < modalPool.length - 1}
          onPrev={() => {
            if (selectedIndex > 0) {
              setModalOriginRect(null);
              setSelectedListingId(modalPool[selectedIndex - 1].id);
            }
          }}
          onNext={() => {
            if (selectedIndex >= 0 && selectedIndex < modalPool.length - 1) {
              setModalOriginRect(null);
              setSelectedListingId(modalPool[selectedIndex + 1].id);
            }
          }}
          isCompared={activeListing ? comparedIds.includes(activeListing.id) : false}
          onToggleCompare={handleToggleCompare}
          compareFull={comparedIds.length >= 3}
        />

        {/* Dock-Controlled Gemini Legal & Municipal Chatbot Window */}
        <LegalChatbotWidget
          isOpen={isChatOpen}
          onClose={handleCloseChat}
          onMinimize={handleMinimizeChat}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppContent />
    </AppStoreProvider>
  );
}
