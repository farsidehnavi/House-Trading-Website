import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { ArchitecturalPlateType } from '../types/realEstate';

interface PropertyMediaProps {
  imageUrl?: string;
  imageAlt: string;
  plateType?: ArchitecturalPlateType;
  title: string;
  referenceCode: string;
  className?: string;
}

function ArchitecturalPlate({
  plateType,
  referenceCode,
}: {
  plateType: ArchitecturalPlateType;
  referenceCode: string;
}) {
  if (plateType === 'topographic-parcel') {
    return (
      <div className="relative h-full w-full bg-[#F1F4F7] flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label="نقشه تفکیکی و موقعیت قطعه زمین"
        >
          <defs>
            <pattern id="surveyGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="#F1F4F7" />
          <rect width="400" height="300" fill="url(#surveyGrid)" />

          <path d="M -20 75 Q 110 45, 220 95 T 420 70" fill="none" stroke="#94A3B8" strokeWidth="1" />
          <path d="M -20 115 Q 120 85, 230 135 T 420 115" fill="none" stroke="#94A3B8" strokeWidth="1" />
          <path d="M -20 160 Q 130 125, 240 175 T 420 160" fill="none" stroke="#94A3B8" strokeWidth="1" />
          <path d="M -20 205 Q 120 175, 235 215 T 420 205" fill="none" stroke="#94A3B8" strokeWidth="1" />

          <polygon
            points="78,56 322,64 338,228 66,236"
            fill="#16324F"
            fillOpacity="0.06"
            stroke="#16324F"
            strokeWidth="2"
          />
          <polygon
            points="102,82 298,88 310,202 92,208"
            fill="none"
            stroke="#16324F"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <rect
            x="148"
            y="112"
            width="104"
            height="64"
            fill="#FFFFFF"
            fillOpacity="0.78"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <text x="200" y="148" textAnchor="middle" fill="#1E293B" fontSize="11" fontFamily="Vazirmatn, sans-serif">
            محدوده ساخت مجاز
          </text>

          <text x="200" y="46" textAnchor="middle" fill="#334155" fontSize="10.5" fontFamily="Vazirmatn, sans-serif">
            بر قطعه: ۱۵ متر
          </text>
          <text x="200" y="258" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="Vazirmatn, sans-serif">
            نقشه تفکیکی · کد {referenceCode} · مقیاس ۱:۲۵۰
          </text>

          <g transform="translate(356, 42)">
            <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            <path d="M 0 -9 L 4 5 L 0 2 L -4 5 Z" fill="#16324F" />
          </g>
        </svg>
      </div>
    );
  }

  if (plateType === 'commercial-floorplan') {
    return (
      <div className="relative h-full w-full bg-[#F1F4F7] flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label="پلان معماری واحد تجاری"
        >
          <defs>
            <pattern id="commGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#CBD5E1" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="#F1F4F7" />
          <rect width="400" height="300" fill="url(#commGrid)" />

          <rect x="54" y="48" width="292" height="190" fill="#FFFFFF" stroke="#16324F" strokeWidth="2.5" />
          <line x1="54" y1="238" x2="290" y2="238" stroke="#0284C7" strokeWidth="4" />
          <line x1="54" y1="70" x2="54" y2="238" stroke="#0284C7" strokeWidth="4" />

          <line x1="250" y1="48" x2="250" y2="155" stroke="#334155" strokeWidth="1.5" />
          <line x1="250" y1="106" x2="346" y2="106" stroke="#334155" strokeWidth="1.5" />
          <line x1="296" y1="106" x2="296" y2="155" stroke="#334155" strokeWidth="1.5" />

          <rect x="148" y="136" width="8" height="8" fill="#16324F" />
          <rect x="148" y="48" width="8" height="8" fill="#16324F" />

          <text x="152" y="182" textAnchor="middle" fill="#1E293B" fontSize="11.5" fontFamily="Vazirmatn, sans-serif">
            سالن نمایش اصلی (۲۱۰ متر)
          </text>
          <text x="298" y="80" textAnchor="middle" fill="#475569" fontSize="9.5" fontFamily="Vazirmatn, sans-serif">
            دفتر مدیریت
          </text>
          <text x="273" y="134" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="Vazirmatn, sans-serif">
            سرویس
          </text>
          <text x="321" y="134" textAnchor="middle" fill="#475569" fontSize="9" fontFamily="Vazirmatn, sans-serif">
            انبار
          </text>
          <text x="200" y="264" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="Vazirmatn, sans-serif">
            ۲۲ متر بر ویترین دونبش · پلان {referenceCode}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-[#F1F4F7] flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        role="img"
        aria-label="نمای معماری عمارت حیاط مرکزی"
      >
        <defs>
          <pattern id="elevGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="#F1F4F7" />
        <rect width="400" height="300" fill="url(#elevGrid)" />

        <line x1="28" y1="216" x2="372" y2="216" stroke="#16324F" strokeWidth="1.8" />

        <rect x="46" y="136" width="110" height="80" fill="#FFFFFF" stroke="#16324F" strokeWidth="1.8" />
        <line x1="36" y1="136" x2="164" y2="136" stroke="#16324F" strokeWidth="3" />
        <rect x="64" y="154" width="32" height="62" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
        <rect x="104" y="154" width="36" height="44" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />

        <rect x="156" y="122" width="112" height="94" fill="#FFFFFF" stroke="#16324F" strokeWidth="1.8" />
        <line x1="146" y1="122" x2="278" y2="122" stroke="#16324F" strokeWidth="3" />
        <rect x="168" y="136" width="88" height="80" fill="#E2E8F0" fillOpacity="0.65" stroke="#334155" strokeWidth="1.2" />
        <line x1="197" y1="136" x2="197" y2="216" stroke="#475569" strokeWidth="1" />
        <line x1="227" y1="136" x2="227" y2="216" stroke="#475569" strokeWidth="1" />

        <rect x="268" y="150" width="88" height="66" fill="#FFFFFF" stroke="#16324F" strokeWidth="1.8" />
        <line x1="262" y1="150" x2="364" y2="150" stroke="#16324F" strokeWidth="3" />
        <rect x="282" y="168" width="60" height="48" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />

        <text x="200" y="250" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="Vazirmatn, sans-serif">
          نمای معماری حیاط مرکزی · کد {referenceCode}
        </text>
      </svg>
    </div>
  );
}

export const PropertyMedia: React.FC<PropertyMediaProps> = ({
  imageUrl,
  imageAlt,
  plateType,
  title,
  referenceCode,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (plateType && !imageUrl) {
    return (
      <div className={`w-full h-full ${className}`}>
        <ArchitecturalPlate plateType={plateType} referenceCode={referenceCode} />
      </div>
    );
  }

  if (!imageUrl || hasError) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100 flex flex-col items-center justify-center px-6 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-700">{title}</span>
        <span className="text-xs text-slate-500 mt-0.5">{referenceCode}</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
