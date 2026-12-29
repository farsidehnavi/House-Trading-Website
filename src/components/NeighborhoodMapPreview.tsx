import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed, Lock, MapPin } from 'lucide-react';
import { Neighborhood } from '../types/realEstate';
import { formatPersianNumber, toPersianDigits } from '../utils/persianFormat';

interface NeighborhoodMapPreviewProps {
  neighborhood: Neighborhood;
  address: string;
  approxLat: number;
  approxLng: number;
  exactLat?: number;
  exactLng?: number;
  showExactPin?: boolean;
}

export const NeighborhoodMapPreview: React.FC<NeighborhoodMapPreviewProps> = ({
  neighborhood,
  address,
  approxLat,
  approxLng,
  exactLat,
  exactLng,
  showExactPin = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const hasExact = showExactPin && typeof exactLat === 'number' && typeof exactLng === 'number';
  const focusLat = hasExact ? exactLat : approxLat;
  const focusLng = hasExact ? exactLng : approxLng;

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [focusLat, focusLng],
      zoom: hasExact ? 16 : 14,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // Public approximate privacy circle (always displayed)
    L.circle([approxLat, approxLng], {
      radius: 320,
      color: '#2563eb',
      weight: 2,
      dashArray: '6 5',
      fillColor: '#3b82f6',
      fillOpacity: 0.16,
    }).addTo(map);

    // Center dot inside approximate zone for public reference
    if (!hasExact) {
      L.circleMarker([approxLat, approxLng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#2563eb',
        fillOpacity: 0.9,
      }).addTo(map);
    }

    // Staff-only exact pin marker
    if (hasExact) {
      const exactIcon = L.divIcon({
        className: 'kestrel-pin-wrapper',
        html: '<div class="kestrel-pin-pill kestrel-pin-pill--internal">موقعیت دقیق</div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([exactLat, exactLng], { icon: exactIcon }).addTo(map);
    }

    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 240);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, [approxLat, approxLng, exactLat, exactLng, hasExact, focusLat, focusLng]);

  const handleRecenter = () => {
    mapRef.current?.setView([focusLat, focusLng], hasExact ? 16 : 14, { animate: true });
  };

  return (
    <div className="py-5 sm:py-6 border-b border-slate-900/[0.07] dark:border-white/[0.1]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span>موقعیت ملک در اصفهان (OpenStreetMap)</span>
            {hasExact && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>مختصات دقیق · همکاران</span>
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {hasExact
              ? `دایره آبی: محدوده تقریبی عمومی · نشانگر نارنجی: موقعیت دقیق ملک (${toPersianDigits(exactLat!.toFixed(5))}، ${toPersianDigits(exactLng!.toFixed(5))})`
              : `اصفهان، ${neighborhood} · محدوده تقریبی با شعاع حدود ${formatPersianNumber(320)} متر جهت حفظ حریم خصوصی مالک نمایش داده می‌شود.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-xs font-medium rounded-xl bg-white/75 dark:bg-slate-800/75 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
          <span>مرکز نقشه</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-slate-300/70 dark:border-white/15">
        <div
          ref={containerRef}
          className="h-[240px] sm:h-[280px] w-full z-0"
          aria-label={`نقشه محله ${neighborhood} اصفهان`}
        />

        <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-[400] max-w-[calc(100%-1.5rem)] inline-flex items-center gap-1.5 bg-white/88 dark:bg-slate-900/82 backdrop-blur-md border border-white/80 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-sky-300 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium">{address}</span>
        </div>
      </div>
    </div>
  );
};
