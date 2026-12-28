import React, { useState } from 'react';
import { GitCompareArrows, Trash2, X } from 'lucide-react';
import { PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { PropertyListing } from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  toPersianDigits,
} from '../utils/persianFormat';
import { MacWindow } from './MacWindow';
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
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      id="comparison"
      aria-label="مقایسه هم‌زمان املاک"
      className="pt-6 sm:pt-8 pb-8 scroll-mt-20"
    >
      <div
        className={`mx-auto px-3 sm:px-6 lg:px-8 transition-[max-width] duration-200 ${
          isExpanded ? 'max-w-[1440px]' : 'max-w-[1280px]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              مقایسه هم‌زمان املاک
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl">
              تا ۳ ملک را از صفحه اصلی یا صفحه محله‌ها انتخاب کنید تا قیمت کل، قیمت هر متر مربع، سن بنا، محله، متراژ و امکانات آن‌ها را کنار هم مقایسه کنید.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              {formatPersianNumber(comparedListings.length)} از ۳ ملک انتخاب شده
            </span>
            {comparedListings.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 glass-subtle hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>پاک کردن مقایسه</span>
              </button>
            )}
          </div>
        </div>

        <MacWindow
          title="جدول مقایسه مشخصات املاک"
          subtitle={`${formatPersianNumber(comparedListings.length)} ملک فعال در فهرست مقایسه`}
          onClose={comparedListings.length > 0 ? onClearAll : undefined}
          closeLabel="پاک‌کردن همه موارد مقایسه"
          onToggleExpand={() => setIsExpanded((v) => !v)}
          isExpanded={isExpanded}
          expandLabel={isExpanded ? 'عرض استاندارد' : 'گسترش عرض جدول'}
          bodyClassName="p-4 sm:p-6"
        >
          {comparedListings.length === 0 ? (
            <div className="glass-subtle rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <GitCompareArrows className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    هنوز ملکی برای مقایسه انتخاب نشده است
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    روی دکمه «افزودن به مقایسه» در صفحه اصلی کلیک کنید یا مقایسه نمونه را بارگذاری کنید.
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
                  className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-white bg-white/75 dark:bg-slate-800/75 border border-slate-300/70 dark:border-white/15 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  انتخاب از فهرست املاک
                </a>
                <button
                  type="button"
                  onClick={onLoadSamplePair}
                  className="mac-btn-primary w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  مقایسه ۳ ملک نمونه
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-slate-900/[0.08] dark:border-white/[0.1]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-right">
                  <thead>
                    <tr className="border-b border-slate-900/[0.08] dark:border-white/[0.1] bg-white/55 dark:bg-slate-900/55">
                      <th
                        scope="col"
                        className="sticky right-0 z-10 bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-md w-36 sm:w-44 p-4 text-xs font-semibold text-slate-700 dark:text-slate-200 align-bottom border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        مشخصات مقایسه
                      </th>
                      {comparedListings.map((item) => (
                        <th key={item.id} scope="col" className="p-4 align-top min-w-[210px]">
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                              کد {item.referenceCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(item.id)}
                              aria-label={`حذف ${item.title} از مقایسه`}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectListing(item)}
                            className="block w-full text-right group cursor-pointer"
                          >
                            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-200/70 dark:bg-slate-800/70 border border-white/60 dark:border-white/10 mb-2.5">
                              <PropertyMedia
                                imageUrl={item.imageUrl}
                                imageAlt={item.imageAlt}
                                plateType={item.plateType}
                                title={item.title}
                                referenceCode={item.referenceCode}
                              />
                            </div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-300 group-hover:underline underline-offset-4 leading-snug">
                              {item.title}
                            </div>
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.08] text-xs sm:text-sm">
                    <tr>
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        قیمت کل
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 font-bold text-blue-700 dark:text-sky-300 tabular-nums"
                        >
                          {formatTomanCompact(item.price)}
                        </td>
                      ))}
                    </tr>

                    <tr className="bg-slate-900/[0.025] dark:bg-white/[0.03]">
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-slate-50/95 dark:bg-slate-800/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        قیمت هر متر مربع
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 font-semibold text-slate-900 dark:text-white tabular-nums"
                        >
                          {formatTomanCompact(Math.round(item.price / Math.max(item.areaSqm, 1)))}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        نوع ملک
                      </th>
                      {comparedListings.map((item) => (
                        <td key={item.id} className="p-4 text-slate-800 dark:text-slate-200">
                          {PROPERTY_TYPE_LABELS[item.type]}
                        </td>
                      ))}
                    </tr>

                    <tr className="bg-slate-900/[0.025] dark:bg-white/[0.03]">
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-slate-50/95 dark:bg-slate-800/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        منطقه و محله
                      </th>
                      {comparedListings.map((item) => (
                        <td key={item.id} className="p-4 text-slate-800 dark:text-slate-200">
                          {item.neighborhood}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        متراژ
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 text-slate-800 dark:text-slate-200 tabular-nums"
                        >
                          {item.areaLabel}
                          {item.lotSize ? ` (${item.lotSize})` : ''}
                        </td>
                      ))}
                    </tr>

                    <tr className="bg-slate-900/[0.025] dark:bg-white/[0.03]">
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-slate-50/95 dark:bg-slate-800/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        سن بنا
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 text-slate-800 dark:text-slate-200 tabular-nums"
                        >
                          {getBuildingAgeLabel(item)}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1]"
                      >
                        خواب / پارکینگ
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 text-slate-800 dark:text-slate-200 tabular-nums"
                        >
                          {item.bedrooms !== undefined
                            ? `${formatPersianNumber(item.bedrooms)} خواب · `
                            : ''}
                          {item.parkingOrFrontage}
                        </td>
                      ))}
                    </tr>

                    <tr className="bg-slate-900/[0.025] dark:bg-white/[0.03]">
                      <th
                        scope="row"
                        className="sticky right-0 z-10 bg-slate-50/95 dark:bg-slate-800/90 backdrop-blur-md p-4 font-medium text-slate-600 dark:text-slate-300 border-l border-slate-900/[0.08] dark:border-white/[0.1] align-top"
                      >
                        امکانات و مزایا
                      </th>
                      {comparedListings.map((item) => (
                        <td
                          key={item.id}
                          className="p-4 text-slate-700 dark:text-slate-300 align-top"
                        >
                          <ul className="space-y-1.5 text-xs">
                            {item.highlights.slice(0, 3).map((hl) => (
                              <li key={hl} className="flex items-start gap-1.5">
                                <span
                                  className="text-blue-600 dark:text-sky-400 font-bold"
                                  aria-hidden="true"
                                >
                                  –
                                </span>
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
        </MacWindow>
      </div>
    </section>
  );
};
