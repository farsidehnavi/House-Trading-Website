import React from 'react';
import { GitCompareArrows, Trash2, X } from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  toPersianDigits,
} from '../utils/persianFormat';
import { PropertyMedia } from './PropertyMedia';

interface PropertyComparisonSectionProps {
  comparedListings: PropertyListing[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onSelectListing: (listing: PropertyListing) => void;
  onLoadSamplePair: () => void;
  onBrowseListings?: () => void;
}

const CURRENT_PERSIAN_YEAR = 1405;

function getBuildingAgeLabel(listing: PropertyListing): string {
  if (!listing.yearBuilt) {
    return 'زمین / بدون بنا';
  }
  const age = Math.max(0, CURRENT_PERSIAN_YEAR - listing.yearBuilt);
  if (age === 0) return `نوساز (${toPersianDigits(listing.yearBuilt)})`;
  return `${formatPersianNumber(age)} سال ساخت (${toPersianDigits(listing.yearBuilt)})`;
}

export const PropertyComparisonSection: React.FC<PropertyComparisonSectionProps> = ({
  comparedListings,
  onRemove,
  onClearAll,
  onSelectListing,
  onLoadSamplePair,
  onBrowseListings,
}) => {
  return (
    <section
      id="comparison"
      aria-label="مقایسه هم‌زمان املاک"
      className="py-10 sm:py-14 bg-white min-h-[60vh] scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              مقایسه هم‌زمان املاک
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              تا ۳ ملک را از صفحه اصلی یا صفحه محله‌ها انتخاب کنید تا قیمت کل، قیمت هر متر مربع، سن بنا، محله، متراژ و امکانات آن‌ها را کنار هم مقایسه کنید.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {formatPersianNumber(comparedListings.length)} از ۳ ملک انتخاب شده
            </span>
            {comparedListings.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>پاک کردن مقایسه</span>
              </button>
            )}
          </div>
        </div>

        {comparedListings.length === 0 ? (
          <div className="bg-[#F7F8FA] border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#16324F]">
                <GitCompareArrows className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  هنوز ملکی برای مقایسه انتخاب نشده است
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  روی دکمه «افزودن به مقایسه» در کارت‌های آگهی کلیک کنید یا مقایسه نمونه را بارگذاری کنید.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBrowseListings?.();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#16324F] bg-white border border-slate-300 hover:border-[#16324F] hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                انتخاب از فهرست املاک
              </a>
              <button
                type="button"
                onClick={onLoadSamplePair}
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#16324F] hover:bg-[#1E4266] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                مقایسه ۳ ملک نمونه
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-right">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F8FA]">
                    <th
                      scope="col"
                      className="sticky right-0 z-10 bg-[#F7F8FA] w-36 sm:w-44 p-4 text-xs font-semibold text-slate-600 align-bottom border-l border-slate-200/80"
                    >
                      مشخصات مقایسه
                    </th>
                    {comparedListings.map((item) => (
                      <th key={item.id} scope="col" className="p-4 align-top min-w-[210px]">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <span className="text-xs font-medium text-slate-500 tabular-nums">
                            کد {item.referenceCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`حذف ${item.title} از مقایسه`}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectListing(item)}
                          className="block w-full text-right group cursor-pointer"
                        >
                          <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200/80 mb-2.5">
                            <PropertyMedia
                              imageUrl={item.imageUrl}
                              imageAlt={item.imageAlt}
                              plateType={item.plateType}
                              title={item.title}
                              referenceCode={item.referenceCode}
                            />
                          </div>
                          <div className="text-sm font-semibold text-slate-900 group-hover:text-[#16324F] group-hover:underline underline-offset-4 leading-snug">
                            {item.title}
                          </div>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  <tr>
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-white p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      قیمت کل
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 font-semibold text-[#16324F] tabular-nums">
                        {formatTomanCompact(item.price)}
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-slate-50/40">
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-[#FAFBFD] p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      قیمت هر متر مربع
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 font-semibold text-slate-900 tabular-nums">
                        {formatTomanCompact(Math.round(item.price / Math.max(item.areaSqm, 1)))}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-white p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      نوع ملک
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-800">
                        {PROPERTY_TYPE_LABELS[item.type]}
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-slate-50/40">
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-[#FAFBFD] p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      منطقه و محله
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-800">
                        {item.neighborhood}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-white p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      متراژ
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-800 tabular-nums">
                        {item.areaLabel}
                        {item.lotSize ? ` (${item.lotSize})` : ''}
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-slate-50/40">
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-[#FAFBFD] p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      سن بنا
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-800 tabular-nums">
                        {getBuildingAgeLabel(item)}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-white p-4 font-medium text-slate-600 border-l border-slate-200/80"
                    >
                      خواب / پارکینگ
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-800 tabular-nums">
                        {item.bedrooms !== undefined
                          ? `${formatPersianNumber(item.bedrooms)} خواب · `
                          : ''}
                        {item.parkingOrFrontage}
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-slate-50/40">
                    <th
                      scope="row"
                      className="sticky right-0 z-10 bg-[#FAFBFD] p-4 font-medium text-slate-600 border-l border-slate-200/80 align-top"
                    >
                      امکانات و مزایا
                    </th>
                    {comparedListings.map((item) => (
                      <td key={item.id} className="p-4 text-slate-700 align-top">
                        <ul className="space-y-1.5 text-xs">
                          {item.highlights.slice(0, 3).map((hl) => (
                            <li key={hl} className="flex items-start gap-1.5">
                              <span className="text-[#16324F]" aria-hidden="true">–</span>
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
