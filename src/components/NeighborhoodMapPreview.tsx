import React, { useMemo, useState } from 'react';
import { LocateFixed, MapPin, Minus, Plus, Trees } from 'lucide-react';
import { Neighborhood } from '../types/realEstate';
import { formatPersianNumber, toPersianDigits } from '../utils/persianFormat';

interface NeighborhoodMapPreviewProps {
  neighborhood: Neighborhood;
  address: string;
  listingId: string;
}

interface DistrictMapProfile {
  mainStreets: { label: string; x: number; y: number }[];
  park: { x: number; y: number; w: number; h: number; label: string };
  transit: { x: number; y: number; label: string };
  shopping: { x: number; y: number; label: string };
  zoneLabel: string;
}

const DISTRICT_PROFILES: Record<Neighborhood, DistrictMapProfile> = {
  'فرشته و الهیه': {
    mainStreets: [
      { label: 'خیابان فرشته', x: 320, y: 102 },
      { label: 'بلوار چمران / مدرس', x: 112, y: 158 },
      { label: 'مریم شرقی', x: 432, y: 185 },
    ],
    park: { x: 74, y: 42, w: 96, h: 52, label: 'بوستان الهیه' },
    transit: { x: 175, y: 208, label: 'دسترسی مترو قیطریه (۶ دقیقه)' },
    shopping: { x: 430, y: 56, label: 'مرکز خرید مدرن' },
    zoneLabel: 'منطقه ۱ · محدوده فرشته و الهیه',
  },
  'نیاوران': {
    mainStreets: [
      { label: 'خیابان باهنر (نیاوران)', x: 300, y: 104 },
      { label: 'خیابان یاسر / منظریه', x: 156, y: 176 },
      { label: 'کوچه مشجر کوهپایه', x: 446, y: 162 },
    ],
    park: { x: 382, y: 34, w: 120, h: 54, label: 'باغ و بوستان نیاوران' },
    transit: { x: 144, y: 214, label: 'ایستگاه اتوبوس و تاکسی نیاوران' },
    shopping: { x: 112, y: 66, label: 'مرکز تجاری و درمانی' },
    zoneLabel: 'منطقه ۱ · کوهپایه نیاوران',
  },
  'شهرک غرب': {
    mainStreets: [
      { label: 'بلوار خوردین', x: 308, y: 102 },
      { label: 'بلوار دادمان', x: 165, y: 192 },
      { label: 'توحید سوم', x: 442, y: 154 },
    ],
    park: { x: 82, y: 142, w: 108, h: 56, label: 'بوستان نهج‌البلاغه' },
    transit: { x: 420, y: 212, label: 'ایستگاه مترو میدان صنعت' },
    shopping: { x: 256, y: 48, label: 'مجتمع تجاری ایران‌زمین' },
    zoneLabel: 'منطقه ۲ · بافت شهرک غرب',
  },
  'سعادت‌آباد': {
    mainStreets: [
      { label: 'بلوار دریا', x: 302, y: 102 },
      { label: 'بلوار سرو غربی', x: 150, y: 165 },
      { label: 'میدان کاج', x: 448, y: 185 },
    ],
    park: { x: 388, y: 142, w: 104, h: 52, label: 'بوستان شفق' },
    transit: { x: 148, y: 212, label: 'محور دسترسی یادگار امام' },
    shopping: { x: 136, y: 54, label: 'مراکز خرید و کلینیک' },
    zoneLabel: 'منطقه ۲ · سعادت‌آباد',
  },
  'پردیس و لواسان': {
    mainStreets: [
      { label: 'محور اصلی باغ‌شهر', x: 300, y: 102 },
      { label: 'جاده افجه / نخلستان', x: 158, y: 175 },
      { label: 'گذر دشت کوهستانی', x: 448, y: 162 },
    ],
    park: { x: 76, y: 36, w: 122, h: 58, label: 'دامنه و فضای سبز' },
    transit: { x: 416, y: 214, label: 'دسترسی آزادراه شرق' },
    shopping: { x: 392, y: 52, label: 'میدان و خدمات محلی' },
    zoneLabel: 'حومه شمال‌شرق · پردیس و لواسان',
  },
};

function computePinCenter(listingId: string): { cx: number; cy: number } {
  let hash = 0;
  for (let i = 0; i < listingId.length; i++) {
    hash = (hash * 31 + listingId.charCodeAt(i)) % 997;
  }
  const offsetX = ((hash % 7) - 3) * 14;
  const offsetY = (((hash >> 3) % 5) - 2) * 11;
  return {
    cx: 295 + offsetX,
    cy: 124 + offsetY,
  };
}

export const NeighborhoodMapPreview: React.FC<NeighborhoodMapPreviewProps> = ({
  neighborhood,
  address,
  listingId,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showAmenities, setShowAmenities] = useState(true);

  const profile = DISTRICT_PROFILES[neighborhood];
  const center = useMemo(() => computePinCenter(listingId), [listingId]);
  const scaleMeters = Math.round(300 / zoomLevel);

  return (
    <div className="py-5 sm:py-6 border-b border-slate-900/[0.07] dark:border-white/[0.1]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            موقعیت تقریبی روی نقشه محله
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {profile.zoneLabel} · محدوده حدودی ملک جهت حفظ حریم خصوصی مالک نمایش داده می‌شود.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAmenities((prev) => !prev)}
          aria-pressed={showAmenities}
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
            showAmenities
              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent'
              : 'bg-white/75 dark:bg-slate-800/75 text-slate-700 dark:text-slate-200 border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          <Trees className="w-3.5 h-3.5" aria-hidden="true" />
          <span>نمایش دسترسی‌ها</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-slate-300/70 dark:border-white/15 bg-[#EEF1F5]">
        {/* Map SVG Canvas */}
        <div className="h-[220px] sm:h-[250px] w-full overflow-hidden relative">
          <svg
            viewBox="0 0 600 260"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={`نقشه تقریبی محله ${neighborhood}`}
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: `${(center.cx / 600) * 100}% ${(center.cy / 260) * 100}%`,
            }}
            className="w-full h-full transition-transform duration-200 ease-out select-none"
          >
            {/* Base Urban Fabric */}
            <rect x="0" y="0" width="600" height="260" fill="#EAEFF4" />

            {/* Subtle Urban Blocks */}
            <g fill="#E1E7EE" stroke="#D3DBE4" strokeWidth="1">
              <rect x="36" y="24" width="110" height="58" rx="4" />
              <rect x="174" y="24" width="122" height="58" rx="4" />
              <rect x="322" y="24" width="118" height="58" rx="4" />
              <rect x="466" y="24" width="102" height="58" rx="4" />

              <rect x="36" y="122" width="110" height="62" rx="4" />
              <rect x="174" y="122" width="122" height="62" rx="4" />
              <rect x="322" y="122" width="118" height="62" rx="4" />
              <rect x="466" y="122" width="102" height="62" rx="4" />

              <rect x="36" y="206" width="110" height="40" rx="4" />
              <rect x="174" y="206" width="122" height="40" rx="4" />
              <rect x="322" y="206" width="246" height="40" rx="4" />
            </g>

            {/* District Green Park */}
            <rect
              x={profile.park.x}
              y={profile.park.y}
              width={profile.park.w}
              height={profile.park.h}
              rx="8"
              fill="#D4E6D8"
              stroke="#B6D1BC"
              strokeWidth="1.2"
            />

            {/* Secondary Roads */}
            <g stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round">
              <line x1="160" y1="0" x2="160" y2="260" />
              <line x1="308" y1="0" x2="308" y2="260" />
              <line x1="452" y1="0" x2="452" y2="260" />
              <line x1="0" y1="195" x2="600" y2="195" />
            </g>

            {/* Main Arterial Boulevard */}
            <path
              d="M 0 105 Q 240 94 420 108 T 600 100"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="12"
            />
            <path
              d="M 0 105 Q 240 94 420 108 T 600 100"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="9"
            />

            {/* Street Labels */}
            {profile.mainStreets.map((st) => (
              <g key={st.label} transform={`translate(${st.x}, ${st.y})`}>
                <rect
                  x="-54"
                  y="-10"
                  width="108"
                  height="18"
                  rx="4"
                  fill="#FFFFFF"
                  fillOpacity="0.88"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {st.label}
                </text>
              </g>
            ))}

            {/* Optional District Access Markers */}
            {showAmenities && (
              <g>
                {/* Park Label */}
                <text
                  x={profile.park.x + profile.park.w / 2}
                  y={profile.park.y + profile.park.h / 2 + 3}
                  textAnchor="middle"
                  fill="#2F5E3B"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {profile.park.label}
                </text>

                {/* Transit Marker */}
                <g transform={`translate(${profile.transit.x}, ${profile.transit.y})`}>
                  <circle r="5" fill="#16324F" />
                  <circle r="2" fill="#FFFFFF" />
                  <rect
                    x="-62"
                    y="9"
                    width="124"
                    height="17"
                    rx="4"
                    fill="#16324F"
                    fillOpacity="0.9"
                  />
                  <text
                    x="0"
                    y="21"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="500"
                  >
                    {profile.transit.label}
                  </text>
                </g>

                {/* Shopping / Services Marker */}
                <g transform={`translate(${profile.shopping.x}, ${profile.shopping.y})`}>
                  <circle r="4.5" fill="#475569" />
                  <rect
                    x="-52"
                    y="8"
                    width="104"
                    height="16"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#CBD5E1"
                    strokeWidth="0.8"
                  />
                  <text
                    x="0"
                    y="19"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="8.5"
                    fontWeight="500"
                  >
                    {profile.shopping.label}
                  </text>
                </g>
              </g>
            )}

            {/* Divar-style Approximate Privacy Radius Circle */}
            <g transform={`translate(${center.cx}, ${center.cy})`}>
              <circle
                r="52"
                fill="#16324F"
                fillOpacity="0.14"
                stroke="#16324F"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              <circle r="10" fill="#16324F" fillOpacity="0.22" />
              <circle r="5.5" fill="#16324F" stroke="#FFFFFF" strokeWidth="2" />
            </g>
          </svg>

          {/* Top-Left Map Controls (Zoom & Reset) */}
          <div className="absolute top-3 left-3 flex flex-col bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-white/80 dark:border-white/15 rounded-xl shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(1.6, Number((z + 0.2).toFixed(2))))}
              aria-label="بزرگنمایی نقشه"
              className="w-9 h-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 border-b border-slate-900/[0.08] dark:border-white/10 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.9, Number((z - 0.2).toFixed(2))))}
              aria-label="کوچک‌نمایی نقشه"
              className="w-9 h-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 border-b border-slate-900/[0.08] dark:border-white/10 cursor-pointer transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              aria-label="بازنشانی نمای نقشه"
              className="w-9 h-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <LocateFixed className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom-Right Address & Scale Footer */}
          <div className="absolute bottom-2.5 right-2.5 left-2.5 sm:left-auto flex flex-wrap items-center justify-between sm:justify-start gap-2 bg-white/88 dark:bg-slate-900/82 backdrop-blur-md border border-white/80 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 shadow-sm">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-blue-700 dark:text-sky-300 shrink-0" aria-hidden="true" />
              <span className="truncate font-medium">{address}</span>
            </span>
            <span className="text-slate-400 dark:text-slate-500 hidden sm:inline" aria-hidden="true">
              |
            </span>
            <span className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
              شعاع تقریبی {formatPersianNumber(scaleMeters)} متر (بزرگنمایی {toPersianDigits(Math.round(zoomLevel * 100))}٪)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
