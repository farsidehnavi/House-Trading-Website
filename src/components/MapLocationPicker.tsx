import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import { ISFAHAN_CENTER, NEIGHBORHOOD_OPTIONS } from '../data/sampleListings';
import { Neighborhood } from '../types/realEstate';
import { toPersianDigits } from '../utils/persianFormat';

interface MapLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  selectedNeighborhood: Neighborhood;
}

export const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  lat,
  lng,
  onChange,
  selectedNeighborhood,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat || ISFAHAN_CENTER[0], lng || ISFAHAN_CENTER[1]],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'kestrel-pin-wrapper',
      html: '<div class="kestrel-pin-pill kestrel-pin-pill--active">موقعیت ملک</div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: pinIcon,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChangeRef.current(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(5));
      const nextLng = Number(e.latlng.lng.toFixed(5));
      marker.setLatLng([nextLat, nextLng]);
      onChangeRef.current(nextLat, nextLng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    const timer = window.setTimeout(() => map.invalidateSize(), 220);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize map once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const jumpToNeighborhood = (name: Neighborhood) => {
    const info = NEIGHBORHOOD_OPTIONS.find((n) => n.name === name);
    if (!info) return;
    onChange(info.centerLat, info.centerLng);
    mapRef.current?.setView([info.centerLat, info.centerLng], 15, { animate: true });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true" />
          <span>انتخاب موقعیت دقیق روی نقشه اصفهان</span>
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">
          {toPersianDigits(lat.toFixed(5))}, {toPersianDigits(lng.toFixed(5))}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {NEIGHBORHOOD_OPTIONS.map((hood) => (
          <button
            key={hood.name}
            type="button"
            onClick={() => jumpToNeighborhood(hood.name)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
              selectedNeighborhood === hood.name
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-700 dark:text-sky-300'
                : 'bg-white/60 dark:bg-slate-800/60 border-slate-300/60 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
            }`}
          >
            {hood.name}
          </button>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden border border-slate-300/70 dark:border-white/15">
        <div ref={containerRef} className="h-[250px] w-full z-0" />
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        روی نقشه کلیک کنید یا نشانگر را بکشید. مختصات دقیق فقط برای مدیر و مشاور نمایش داده می‌شود و کاربران عمومی صرفاً یک دایره تقریبی می‌بینند.
      </p>
    </div>
  );
};
