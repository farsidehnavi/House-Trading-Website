import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import {
  ArrowUpLeft,
  EyeOff,
  List,
  LocateFixed,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ISFAHAN_CENTER,
  LISTING_STATUS_LABELS,
  NEIGHBORHOOD_OPTIONS,
  PROPERTY_TYPE_LABELS,
} from '../data/sampleListings';
import { useAppStore } from '../context/AppStoreContext';
import { PropertyListing, PropertyType } from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  toPersianDigits,
} from '../utils/persianFormat';
import { MacWindow } from './MacWindow';
import { PropertyMedia } from './PropertyMedia';
import { SegmentedControl } from './SegmentedControl';

interface PropertyMapPageProps {
  onSelectListing: (listing: PropertyListing) => void;
}

type MapPriceRange = 'any' | 'under-10b' | '10b-20b' | '20b-35b' | '35b-plus';
type MapAreaRange = 'any' | 'under-120' | '120-200' | '200-350' | '350-plus';
type MobilePane = 'map' | 'list';

function matchPrice(price: number, range: MapPriceRange): boolean {
  switch (range) {
    case 'under-10b':
      return price < 10_000_000_000;
    case '10b-20b':
      return price >= 10_000_000_000 && price <= 20_000_000_000;
    case '20b-35b':
      return price > 20_000_000_000 && price <= 35_000_000_000;
    case '35b-plus':
      return price > 35_000_000_000;
    default:
      return true;
  }
}

function matchArea(areaSqm: number, range: MapAreaRange): boolean {
  switch (range) {
    case 'under-120':
      return areaSqm < 120;
    case '120-200':
      return areaSqm >= 120 && areaSqm <= 200;
    case '200-350':
      return areaSqm > 200 && areaSqm <= 350;
    case '350-plus':
      return areaSqm > 350;
    default:
      return true;
  }
}

function shortPriceLabel(price: number): string {
  const billion = price / 1_000_000_000;
  if (billion >= 1) {
    const formatted = billion >= 10 ? Math.round(billion).toString() : billion.toFixed(1).replace(/\.0$/, '');
    return `${toPersianDigits(formatted)} م‌ت`;
  }
  return `${toPersianDigits(Math.round(price / 1_000_000))} م`;
}

export const PropertyMapPage: React.FC<PropertyMapPageProps> = ({ onSelectListing }) => {
  const { visibleListings, isStaff, getPrivateDetails } = useAppStore();

  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PropertyType | 'all'>('all');
  const [priceRange, setPriceRange] = useState<MapPriceRange>('any');
  const [areaRange, setAreaRange] = useState<MapAreaRange>('any');
  const [syncWithBounds, setSyncWithBounds] = useState(true);
  const [boundsIds, setBoundsIds] = useState<string[] | null>(null);
  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>('map');
  const [isExpanded, setIsExpanded] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterLayerRef = useRef<L.MarkerClusterGroup | null>(null);
  const circleLayerRef = useRef<L.LayerGroup | null>(null);
  const filteredRef = useRef<PropertyListing[]>([]);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleListings.filter((item) => {
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (!matchPrice(item.price, priceRange)) return false;
      if (!matchArea(item.areaSqm, areaRange)) return false;
      if (q) {
        const hay = `${item.title} ${item.neighborhood} ${item.address} ${item.referenceCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleListings, query, selectedType, priceRange, areaRange]);

  filteredRef.current = filteredListings;

  const getDisplayCoords = (item: PropertyListing): [number, number] => {
    if (isStaff) {
      const priv = getPrivateDetails(item.id);
      if (priv) return [priv.exactLat, priv.exactLng];
    }
    return [item.approxLat, item.approxLng];
  };

  const getDisplayCoordsRef = useRef(getDisplayCoords);
  getDisplayCoordsRef.current = getDisplayCoords;

  const computeBoundsSync = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = map.getBounds();
    const inside = filteredRef.current
      .filter((item) => {
        const [lat, lng] = getDisplayCoordsRef.current(item);
        return bounds.contains([lat, lng]);
      })
      .map((item) => item.id);
    setBoundsIds(inside);
  };

  // Initialize Leaflet map + MarkerCluster group once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: ISFAHAN_CENTER,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const clusterGroup = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 48,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        const sizeCls = count >= 10 ? 'kestrel-cluster-bubble kestrel-cluster-bubble--lg' : 'kestrel-cluster-bubble';
        return L.divIcon({
          className: 'kestrel-cluster-icon',
          html: `<div class="${sizeCls}">${toPersianDigits(count)}</div>`,
          iconSize: [count >= 10 ? 48 : 42, count >= 10 ? 48 : 42],
        });
      },
    });

    const circles = L.layerGroup();

    map.addLayer(circles);
    map.addLayer(clusterGroup);

    map.on('moveend zoomend', () => {
      computeBoundsSync();
    });

    mapRef.current = map;
    clusterLayerRef.current = clusterGroup;
    circleLayerRef.current = circles;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
      computeBoundsSync();
    }, 220);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      clusterLayerRef.current = null;
      circleLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-invalidate when mobile pane switches back to map
  useEffect(() => {
    if (mobilePane === 'map') {
      const t = window.setTimeout(() => {
        mapRef.current?.invalidateSize();
        computeBoundsSync();
      }, 150);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobilePane, isExpanded]);

  // Sync markers & privacy circles whenever filters, listings, active selection, or role changes
  useEffect(() => {
    const clusterGroup = clusterLayerRef.current;
    const circleGroup = circleLayerRef.current;
    if (!clusterGroup || !circleGroup) return;

    clusterGroup.clearLayers();
    circleGroup.clearLayers();

    filteredListings.forEach((item) => {
      const [lat, lng] = getDisplayCoords(item);
      const isSelected = item.id === activeListingId;

      // Always draw approximate privacy circle
      L.circle([item.approxLat, item.approxLng], {
        radius: isSelected ? 340 : 260,
        color: item.isInternal ? '#d97706' : '#2563eb',
        weight: isSelected ? 2 : 1.2,
        dashArray: '5 4',
        fillColor: item.isInternal ? '#f59e0b' : '#3b82f6',
        fillOpacity: isSelected ? 0.2 : 0.08,
        interactive: false,
      }).addTo(circleGroup);

      const classes = ['kestrel-pin-pill'];
      if (isSelected) classes.push('kestrel-pin-pill--active');
      if (item.isInternal || item.status !== 'approved') classes.push('kestrel-pin-pill--internal');

      const labelText = shortPriceLabel(item.price);
      const markerIcon = L.divIcon({
        className: 'kestrel-pin-wrapper',
        html: `<div class="${classes.join(' ')}">${labelText}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([lat, lng], { icon: markerIcon });
      marker.on('click', () => {
        setActiveListingId(item.id);
        mapRef.current?.panTo([lat, lng], { animate: true });
      });
      clusterGroup.addLayer(marker);
    });

    computeBoundsSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredListings, activeListingId, isStaff]);

  const displayedList = useMemo(() => {
    if (!syncWithBounds || !boundsIds) return filteredListings;
    const set = new Set(boundsIds);
    return filteredListings.filter((item) => set.has(item.id));
  }, [filteredListings, syncWithBounds, boundsIds]);

  const activeListing = useMemo(
    () => filteredListings.find((item) => item.id === activeListingId) ?? null,
    [filteredListings, activeListingId]
  );

  const hasActiveFilters =
    query.trim() !== '' || selectedType !== 'all' || priceRange !== 'any' || areaRange !== 'any';

  const handleResetFilters = () => {
    setQuery('');
    setSelectedType('all');
    setPriceRange('any');
    setAreaRange('any');
    setActiveListingId(null);
    mapRef.current?.setView(ISFAHAN_CENTER, 12, { animate: true });
  };

  const focusNeighborhood = (name: string) => {
    const info = NEIGHBORHOOD_OPTIONS.find((n) => n.name === name);
    if (!info) return;
    mapRef.current?.setView([info.centerLat, info.centerLng], 14, { animate: true });
  };

  const focusListingOnMap = (item: PropertyListing) => {
    setActiveListingId(item.id);
    const [lat, lng] = getDisplayCoords(item);
    setMobilePane('map');
    window.setTimeout(() => {
      mapRef.current?.setView([lat, lng], 15, { animate: true });
    }, 100);
  };

  return (
    <section id="map-page" aria-label="نقشه املاک اصفهان" className="pt-5 sm:pt-7 pb-8">
      <div
        className={`mx-auto px-3 sm:px-6 lg:px-8 transition-[max-width] duration-200 ${
          isExpanded ? 'max-w-[1480px]' : 'max-w-[1320px]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              نقشه تعاملی املاک فروش اصفهان
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {isStaff
                ? 'حالت همکاران فعال است: موقعیت دقیق املاک، فایل‌های داخلی و در انتظار تأیید روی نقشه نمایش داده می‌شود.'
                : 'محدوده تقریبی املاک تأییدشده جهت حفظ حریم خصوصی مالکان روی نقشه خوشه‌بندی‌شده نمایش داده می‌شود.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-subtle text-xs font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              {formatPersianNumber(displayedList.length)} ملک در محدوده نقشه
            </span>
          </div>
        </div>

        <MacWindow
          title="نقشه و جستجوی مکانی اصفهان"
          subtitle="OpenStreetMap · خوشه‌بندی خودکار نشانگرها"
          onToggleExpand={() => setIsExpanded((v) => !v)}
          isExpanded={isExpanded}
          expandLabel={isExpanded ? 'عرض استاندارد' : 'تمام‌عرض کردن نقشه'}
          bodyClassName="p-3 sm:p-5 space-y-4"
        >
          {/* Filter Bar */}
          <div className="glass-subtle rounded-2xl p-3 sm:p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search
                  className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجوی محله، خیابان یا عنوان ملک..."
                  className="glass-input w-full h-10 pr-9 pl-9 text-sm rounded-xl"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="پاک کردن جستجو"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-900/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="نوع ملک"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as PropertyType | 'all')}
                  className="glass-input w-full h-10 px-3 text-xs sm:text-sm rounded-xl cursor-pointer"
                >
                  <option value="all" className="bg-white dark:bg-slate-900">همه انواع</option>
                  {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k} className="bg-white dark:bg-slate-900">
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="بازه قیمت"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as MapPriceRange)}
                  className="glass-input w-full h-10 px-3 text-xs sm:text-sm rounded-xl cursor-pointer"
                >
                  <option value="any" className="bg-white dark:bg-slate-900">همه قیمت‌ها</option>
                  <option value="under-10b" className="bg-white dark:bg-slate-900">تا ۱۰ میلیارد</option>
                  <option value="10b-20b" className="bg-white dark:bg-slate-900">۱۰ تا ۲۰ میلیارد</option>
                  <option value="20b-35b" className="bg-white dark:bg-slate-900">۲۰ تا ۳۵ میلیارد</option>
                  <option value="35b-plus" className="bg-white dark:bg-slate-900">بالای ۳۵ میلیارد</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="بازه متراژ"
                  value={areaRange}
                  onChange={(e) => setAreaRange(e.target.value as MapAreaRange)}
                  className="glass-input w-full h-10 px-3 text-xs sm:text-sm rounded-xl cursor-pointer"
                >
                  <option value="any" className="bg-white dark:bg-slate-900">همه متراژها</option>
                  <option value="under-120" className="bg-white dark:bg-slate-900">کمتر از ۱۲۰ متر</option>
                  <option value="120-200" className="bg-white dark:bg-slate-900">۱۲۰ تا ۲۰۰ متر</option>
                  <option value="200-350" className="bg-white dark:bg-slate-900">۲۰۰ تا ۳۵۰ متر</option>
                  <option value="350-plus" className="bg-white dark:bg-slate-900">بالای ۳۵۰ متر</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-900/[0.06] dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-1.5">
                {NEIGHBORHOOD_OPTIONS.map((hood) => (
                  <button
                    key={hood.name}
                    type="button"
                    onClick={() => focusNeighborhood(hood.name)}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-white/65 dark:bg-slate-800/60 border border-slate-300/60 dark:border-white/12 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {hood.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncWithBounds}
                    onChange={(e) => setSyncWithBounds(e.target.checked)}
                    className="accent-blue-600 w-3.5 h-3.5"
                  />
                  <span>همگام با محدوده نقشه</span>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:bg-blue-500/10 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>بازنشانی</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Map/List Toggle */}
          <div className="lg:hidden">
            <SegmentedControl
              options={[
                { value: 'map', label: 'نمای نقشه', icon: <MapIcon className="w-4 h-4" /> },
                {
                  value: 'list',
                  label: `فهرست (${formatPersianNumber(displayedList.length)})`,
                  icon: <List className="w-4 h-4" />,
                },
              ]}
              value={mobilePane}
              onChange={setMobilePane}
              layoutId="map-mobile-pane"
              ariaLabel="تغییر بین نقشه و فهرست"
              fullWidthOnMobile
            />
          </div>

          {/* Split View: Interactive Map + Synced List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Map Panel */}
            <div
              className={`lg:col-span-8 relative rounded-2xl overflow-hidden border border-slate-300/70 dark:border-white/15 h-[440px] sm:h-[540px] lg:h-[600px] ${
                mobilePane === 'list' ? 'hidden lg:block' : 'block'
              }`}
            >
              <div
                ref={mapContainerRef}
                className="w-full h-full z-0"
                aria-label="نقشه خوشه‌بندی‌شده املاک اصفهان"
              />

              {/* Reset View Button */}
              <button
                type="button"
                onClick={() => mapRef.current?.setView(ISFAHAN_CENTER, 12, { animate: true })}
                title="نمای کلی اصفهان"
                aria-label="بازگشت به نمای کلی اصفهان"
                className="absolute top-3 left-3 z-[400] w-9 h-9 rounded-xl bg-white/88 dark:bg-slate-900/82 backdrop-blur-md border border-white/80 dark:border-white/15 shadow-md inline-flex items-center justify-center text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                <LocateFixed className="w-4 h-4" />
              </button>

              {/* Marker Preview Floating Card */}
              {activeListing && (
                <div className="absolute bottom-3 inset-x-3 sm:inset-x-auto sm:right-3 sm:w-[340px] z-[400] glass-window rounded-2xl p-3 flex gap-3 items-stretch">
                  <div className="w-24 shrink-0 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 aspect-[4/3]">
                    <PropertyMedia
                      imageUrl={activeListing.imageUrl}
                      imageAlt={activeListing.imageAlt}
                      plateType={activeListing.plateType}
                      title={activeListing.title}
                      referenceCode={activeListing.referenceCode}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-[11px] font-semibold text-blue-700 dark:text-sky-300 truncate">
                          {PROPERTY_TYPE_LABELS[activeListing.type]} · {activeListing.neighborhood}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveListingId(null)}
                          aria-label="بستن پیش‌نمایش"
                          className="w-5 h-5 rounded-md inline-flex items-center justify-center text-slate-500 hover:bg-slate-900/10 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                        {activeListing.title}
                      </h3>
                      {(activeListing.isInternal || activeListing.status !== 'approved') && (
                        <div className="flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          {activeListing.isInternal ? (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>فایل داخلی (فقط همکاران)</span>
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="w-3 h-3" />
                              <span>{LISTING_STATUS_LABELS[activeListing.status]}</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatTomanCompact(activeListing.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectListing(activeListing)}
                        className="mac-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        <span>مشاهده جزئیات</span>
                        <ArrowUpLeft className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Synced Listing Sidebar */}
            <div
              className={`lg:col-span-4 flex flex-col max-h-[540px] lg:max-h-[600px] ${
                mobilePane === 'map' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="flex items-center justify-between px-1 pb-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-semibold">
                  {syncWithBounds ? 'املاک قابل مشاهده در قاب نقشه' : 'همه نتایج فیلترشده'}
                </span>
                <span className="tabular-nums font-bold text-slate-900 dark:text-white">
                  {formatPersianNumber(displayedList.length)} مورد
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2.5 pl-1">
                {displayedList.length === 0 ? (
                  <div className="glass-subtle rounded-2xl p-6 text-center text-xs text-slate-600 dark:text-slate-300 space-y-2">
                    <p>ملکی با فیلترهای فعلی در این محدوده نقشه دیده نمی‌شود.</p>
                    <button
                      type="button"
                      onClick={() => mapRef.current?.setView(ISFAHAN_CENTER, 12, { animate: true })}
                      className="text-blue-700 dark:text-sky-300 font-semibold hover:underline cursor-pointer"
                    >
                      بازگشت به نمای کلی اصفهان
                    </button>
                  </div>
                ) : (
                  displayedList.map((item) => {
                    const isActive = item.id === activeListingId;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl p-3 border transition-all flex gap-3 items-stretch ${
                          isActive
                            ? 'bg-blue-500/12 dark:bg-blue-500/20 border-blue-500/50 shadow-sm'
                            : 'glass-subtle hover:bg-white/70 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => focusListingOnMap(item)}
                          className="w-20 shrink-0 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 aspect-[4/3] cursor-pointer"
                        >
                          <PropertyMedia
                            imageUrl={item.imageUrl}
                            imageAlt={item.imageAlt}
                            plateType={item.plateType}
                            title={item.title}
                            referenceCode={item.referenceCode}
                          />
                        </button>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1">
                          <div>
                            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">{item.neighborhood}</span>
                              <span className="shrink-0 tabular-nums">{item.areaLabel}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => focusListingOnMap(item)}
                              className="text-right text-xs font-bold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 line-clamp-1 cursor-pointer mt-0.5"
                            >
                              {item.title}
                            </button>
                            {(item.isInternal || item.status !== 'approved') && (
                              <span className="inline-block text-[10px] font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
                                {item.isInternal ? 'داخلی' : LISTING_STATUS_LABELS[item.status]}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-xs font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                              {formatTomanCompact(item.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSelectListing(item)}
                              className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-300 hover:underline cursor-pointer whitespace-nowrap"
                            >
                              جزئیات
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </MacWindow>
      </div>
    </section>
  );
};
