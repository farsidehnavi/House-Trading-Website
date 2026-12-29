import React, { useState } from 'react';
import { CheckCircle2, Lock, PlusCircle } from 'lucide-react';
import { NEIGHBORHOOD_OPTIONS, PROPERTY_TYPE_LABELS } from '../data/sampleListings';
import { useAppStore } from '../context/AppStoreContext';
import { Neighborhood, PropertyType } from '../types/realEstate';
import { parseNumericInput } from '../utils/persianFormat';
import { MapLocationPicker } from './MapLocationPicker';

interface AddPropertyFormProps {
  onSuccess?: () => void;
}

export const AddPropertyForm: React.FC<AddPropertyFormProps> = ({ onSuccess }) => {
  const { currentUser, isStaff, createListing } = useAppStore();

  const defaultHood = NEIGHBORHOOD_OPTIONS[0];
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PropertyType>('apartment');
  const [neighborhood, setNeighborhood] = useState<Neighborhood>(defaultHood.name);
  const [address, setAddress] = useState('');
  const [priceBillion, setPriceBillion] = useState('14');
  const [areaSqm, setAreaSqm] = useState('125');
  const [bedrooms, setBedrooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [yearBuilt, setYearBuilt] = useState('1403');
  const [parkingOrFrontage, setParkingOrFrontage] = useState('پارکینگ سندی + انباری');
  const [zoning, setZoning] = useState('مسکونی');
  const [description, setDescription] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('سند تک‌برگ، نورگیر جنوبی');

  const [isConstructionUnit, setIsConstructionUnit] = useState(false);
  const [constructionConditions, setConstructionConditions] = useState('');

  const [isInternal, setIsInternal] = useState(false);
  const [publishImmediately, setPublishImmediately] = useState(false);

  const [ownerName, setOwnerName] = useState(currentUser?.name ?? '');
  const [ownerPhone, setOwnerPhone] = useState(currentUser?.phone ?? '');
  const [ownerEmail, setOwnerEmail] = useState(currentUser?.email ?? '');
  const [ownerNote, setOwnerNote] = useState('');

  const [exactLat, setExactLat] = useState(defaultHood.centerLat);
  const [exactLng, setExactLng] = useState(defaultHood.centerLng);

  const [error, setError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');

  const handleNeighborhoodChange = (next: Neighborhood) => {
    setNeighborhood(next);
    const info = NEIGHBORHOOD_OPTIONS.find((n) => n.name === next);
    if (info) {
      setExactLat(info.centerLat);
      setExactLng(info.centerLng);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedMsg('');

    const price = parseNumericInput(priceBillion) * 1_000_000_000;
    const area = parseNumericInput(areaSqm);
    const beds = type === 'apartment' || type === 'house' ? Math.max(0, Math.round(parseNumericInput(bedrooms))) : undefined;
    const baths = type !== 'land' ? Math.max(0, Math.round(parseNumericInput(bathrooms))) : undefined;
    const year = type !== 'land' && parseNumericInput(yearBuilt) > 1300 ? Math.round(parseNumericInput(yearBuilt)) : undefined;

    const result = createListing({
      title,
      type,
      neighborhood,
      address,
      price,
      areaSqm: area,
      bedrooms: beds,
      bathrooms: baths,
      yearBuilt: year,
      parkingOrFrontage,
      zoning,
      summary: description.slice(0, 120),
      description,
      highlights: highlightsInput
        .split(/[،,\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
      isConstructionUnit,
      constructionConditions: isConstructionUnit ? constructionConditions : undefined,
      isInternal: isStaff ? isInternal : false,
      publishImmediately: isStaff ? publishImmediately : false,
      ownerName,
      ownerPhone,
      ownerEmail,
      ownerNote,
      exactLat,
      exactLng,
    });

    if (!result.ok) {
      setError(result.error || 'ثبت ملک ناموفق بود.');
      return;
    }

    setSubmittedMsg(
      isStaff && publishImmediately
        ? 'ملک با موفقیت ثبت و منتشر شد.'
        : 'ملک ثبت شد و با وضعیت «در انتظار تأیید» در صف بررسی مدیر یا مشاور قرار گرفت. تا زمان تأیید در بخش عمومی نمایش داده نمی‌شود.'
    );
    setTitle('');
    setAddress('');
    setDescription('');
    setConstructionConditions('');
    setOwnerNote('');
    setIsInternal(false);
    setPublishImmediately(false);
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {submittedMsg && (
        <div className="rounded-2xl p-4 bg-emerald-500/12 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
          <span>{submittedMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl p-3.5 bg-rose-500/12 border border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs sm:text-sm">
          {error}
        </div>
      )}

      {/* Basic Public Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            عنوان آگهی ملک (فقط فروش · اصفهان)
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: آپارتمان سه‌خواب نورگیر در چهارباغ بالا"
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            نوع ملک
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType)}
            className="glass-input w-full h-11 px-3 text-sm rounded-xl cursor-pointer"
          >
            {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k} className="bg-white dark:bg-slate-900">
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            محله اصفهان
          </label>
          <select
            value={neighborhood}
            onChange={(e) => handleNeighborhoodChange(e.target.value as Neighborhood)}
            className="glass-input w-full h-11 px-3 text-sm rounded-xl cursor-pointer"
          >
            {NEIGHBORHOOD_OPTIONS.map((hood) => (
              <option key={hood.name} value={hood.name} className="bg-white dark:bg-slate-900">
                {hood.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            محدوده آدرس (نمایش عمومی بدون پلاک دقیق)
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="مثال: محدوده خیابان حکیم نظامی، نزدیک بوستان سعدی"
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            قیمت فروش (میلیارد تومان)
          </label>
          <input
            type="text"
            inputMode="decimal"
            required
            value={priceBillion}
            onChange={(e) => setPriceBillion(e.target.value)}
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            متراژ (متر مربع)
          </label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={areaSqm}
            onChange={(e) => setAreaSqm(e.target.value)}
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
          />
        </div>

        {(type === 'apartment' || type === 'house') && (
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              تعداد خواب
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
            />
          </div>
        )}

        {type !== 'land' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                سرویس بهداشتی
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                سال ساخت / تحویل
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={yearBuilt}
                onChange={(e) => setYearBuilt(e.target.value)}
                className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            پارکینگ / بر ملک
          </label>
          <input
            type="text"
            value={parkingOrFrontage}
            onChange={(e) => setParkingOrFrontage(e.target.value)}
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            کاربری / پهنه
          </label>
          <input
            type="text"
            value={zoning}
            onChange={(e) => setZoning(e.target.value)}
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            امکانات و مزایا (با ویرگول جدا کنید)
          </label>
          <input
            type="text"
            value={highlightsInput}
            onChange={(e) => setHighlightsInput(e.target.value)}
            className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            توضیحات تکمیلی
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="جزئیات نقشه، نورگیری، وضعیت سند و دسترسی‌ها..."
            className="glass-input w-full p-3.5 text-sm rounded-xl"
          />
        </div>
      </div>

      {/* Construction / Pre-sale Unit Section */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
          <input
            type="checkbox"
            checked={isConstructionUnit}
            onChange={(e) => setIsConstructionUnit(e.target.checked)}
            className="accent-blue-600 w-4 h-4"
          />
          <span>این ملک یک واحد در حال ساخت / پیش‌فروش یا پروژه سازنده است</span>
        </label>

        {isConstructionUnit && (
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              شرایط پرداخت، زمان تحویل و تعهدات سازنده
            </label>
            <textarea
              rows={2}
              value={constructionConditions}
              onChange={(e) => setConstructionConditions(e.target.value)}
              placeholder="مثال: ۴۰٪ پیش‌پرداخت، ۴۰٪ مرحله‌ای، ۱۰٪ تحویل کلید، ۱۰٪ زمان سند..."
              className="glass-input w-full p-3 text-sm rounded-xl"
            />
          </div>
        )}
      </div>

      {/* Map Location Picker */}
      <div className="glass-subtle rounded-2xl p-4">
        <MapLocationPicker
          lat={exactLat}
          lng={exactLng}
          onChange={(la, ln) => {
            setExactLat(la);
            setExactLng(ln);
          }}
          selectedNeighborhood={neighborhood}
        />
      </div>

      {/* Private Owner Details (Separated from Public Listing) */}
      <div className="rounded-2xl p-4 bg-amber-500/[0.08] border border-amber-500/25 space-y-3.5">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-300">
          <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>اطلاعات خصوصی مالک (جدا از آگهی عمومی — فقط مدیر و مشاور)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              نام مالک / سازنده
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="glass-input w-full h-10 px-3 text-sm rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              شماره تماس مالک
            </label>
            <input
              type="tel"
              required
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="۰۹۱۳..."
              className="glass-input w-full h-10 px-3 text-sm rounded-xl tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              ایمیل (اختیاری)
            </label>
            <input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              className="glass-input w-full h-10 px-3 text-sm rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
            یادداشت محرمانه برای مشاور (کلید، ساعت تماس، شرایط معاوضه)
          </label>
          <input
            type="text"
            value={ownerNote}
            onChange={(e) => setOwnerNote(e.target.value)}
            className="glass-input w-full h-10 px-3 text-sm rounded-xl"
          />
        </div>
      </div>

      {/* Staff-Only Controls */}
      {isStaff && (
        <div className="glass-subtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
              className="accent-blue-600 w-4 h-4"
            />
            <span>تأیید و انتشار مستقیم (بدون انتظار در صف)</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="accent-amber-600 w-4 h-4"
            />
            <span>علامت‌گذاری به‌عنوان فایل داخلی (فقط مدیر و مشاور)</span>
          </label>
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          className="mac-btn-primary inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold rounded-xl cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>{isStaff && publishImmediately ? 'ثبت و انتشار ملک' : 'ثبت ملک برای بررسی'}</span>
        </button>
      </div>
    </form>
  );
};
