import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  Check,
  Eye,
  EyeOff,
  Heart,
  Info,
  Lock,
  LogOut,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  LISTING_STATUS_LABELS,
  NEIGHBORHOOD_OPTIONS,
  PROPERTY_TYPE_LABELS,
  ROLE_LABELS,
  VISIT_STATUS_LABELS,
} from '../data/sampleListings';
import { useAppStore } from '../context/AppStoreContext';
import {
  Neighborhood,
  PropertyListing,
  PropertyType,
  SignupRole,
  VisitRequestStatus,
} from '../types/realEstate';
import {
  formatPersianNumber,
  formatTomanCompact,
  toPersianDigits,
} from '../utils/persianFormat';
import { AddPropertyForm } from './AddPropertyForm';
import { MacWindow } from './MacWindow';
import { PropertyMedia } from './PropertyMedia';
import { SegmentedControl } from './SegmentedControl';

interface AccountPageProps {
  onSelectListing: (listing: PropertyListing) => void;
}

const BUYER_FEATURES = [
  'پارکینگ سندی',
  'سند تک‌برگ',
  'نورگیر جنوبی',
  'آسانسور',
  'تراس قابل چیدمان',
  'بازسازی‌شده',
];

export const AccountPage: React.FC<AccountPageProps> = ({ onSelectListing }) => {
  const {
    users,
    currentUser,
    role,
    isStaff,
    isAdmin,
    allListings,
    publicListings,
    mySubmittedListings,
    favoriteListings,
    visibleVisitRequests,
    currentBuyerProfile,
    getPrivateDetails,
    signInByEmail,
    registerAccount,
    switchDemoUser,
    signOut,
    toggleFavorite,
    updateVisitRequestStatus,
    approveListing,
    rejectListing,
    toggleInternalListing,
    deleteListing,
    updateUserRole,
    saveBuyerProfile,
    resetDemoData,
  } = useAppStore();

  // Auth screen state
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupRole, setSignupRole] = useState<SignupRole>('buyer');
  const [authError, setAuthError] = useState('');

  // Panel tabs
  const [adminTab, setAdminTab] = useState<'reports' | 'listings' | 'users' | 'requests' | 'add'>('reports');
  const [consultantTab, setConsultantTab] = useState<'review' | 'listings' | 'requests' | 'add'>('review');
  const [ownerTab, setOwnerTab] = useState<'mine' | 'add'>('mine');
  const [buyerTab, setBuyerTab] = useState<'favorites' | 'preferences' | 'requests'>('favorites');

  // Reject note state
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [roleFeedback, setRoleFeedback] = useState('');

  // Buyer preference form state
  const [prefBudget, setPrefBudget] = useState(
    String(currentBuyerProfile?.maxBudgetBillion ?? 22)
  );
  const [prefHood, setPrefHood] = useState<Neighborhood | 'all'>(
    currentBuyerProfile?.preferredNeighborhood ?? 'all'
  );
  const [prefType, setPrefType] = useState<PropertyType | 'all'>(
    currentBuyerProfile?.preferredType ?? 'all'
  );
  const [prefMinArea, setPrefMinArea] = useState(
    String(currentBuyerProfile?.minAreaSqm ?? 120)
  );
  const [prefMinBeds, setPrefMinBeds] = useState(currentBuyerProfile?.minBedrooms ?? 2);
  const [prefFeatures, setPrefFeatures] = useState<string[]>(
    currentBuyerProfile?.desiredFeatures ?? ['پارکینگ سندی', 'سند تک‌برگ']
  );
  const [prefSavedMsg, setPrefSavedMsg] = useState('');

  // Matched approved listings for Buyer
  const buyerMatches = useMemo(() => {
    const budgetToman = Math.max(1, Number(prefBudget) || 20) * 1_000_000_000;
    const minArea = Math.max(0, Number(prefMinArea) || 0);

    return publicListings
      .map((item) => {
        let score = 0;
        if (item.price <= budgetToman) score += 40;
        else if (item.price <= budgetToman * 1.15) score += 20;

        if (prefHood === 'all' || item.neighborhood === prefHood) score += 25;
        if (prefType === 'all' || item.type === prefType) score += 20;
        if (item.areaSqm >= minArea) score += 10;
        if (prefMinBeds === 0 || (item.bedrooms ?? 0) >= prefMinBeds) score += 5;

        return { item, score: Math.min(99, Math.max(15, score)) };
      })
      .sort((a, b) => b.score - a.score);
  }, [publicListings, prefBudget, prefHood, prefType, prefMinArea, prefMinBeds]);

  // Admin analytics
  const adminStats = useMemo(() => {
    const totalViews = allListings.reduce((sum, l) => sum + (l.viewsCount || 0), 0);
    const approvedCount = allListings.filter((l) => l.status === 'approved' && !l.isInternal).length;
    const pendingCount = allListings.filter((l) => l.status === 'pending').length;
    const internalCount = allListings.filter((l) => l.isInternal).length;
    const rejectedCount = allListings.filter((l) => l.status === 'rejected').length;

    const byDistrict = NEIGHBORHOOD_OPTIONS.map((hood) => ({
      name: hood.name,
      count: allListings.filter((l) => l.neighborhood === hood.name).length,
      views: allListings
        .filter((l) => l.neighborhood === hood.name)
        .reduce((s, l) => s + (l.viewsCount || 0), 0),
    }));

    return { totalViews, approvedCount, pendingCount, internalCount, rejectedCount, byDistrict };
  }, [allListings]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = signInByEmail(loginEmail);
    if (!res.ok) setAuthError(res.error || 'ورود ناموفق بود.');
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = registerAccount({
      name: signupName,
      email: signupEmail,
      phone: signupPhone,
      role: signupRole,
    });
    if (!res.ok) setAuthError(res.error || 'ثبت‌نام ناموفق بود.');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    saveBuyerProfile({
      maxBudgetBillion: Math.max(1, Number(prefBudget) || 20),
      preferredNeighborhood: prefHood,
      preferredType: prefType,
      minAreaSqm: Math.max(0, Number(prefMinArea) || 0),
      minBedrooms: prefMinBeds,
      desiredFeatures: prefFeatures,
    });
    setPrefSavedMsg('ترجیحات و بودجه شما ذخیره شد و فهرست تطبیق به‌روزرسانی گردید.');
    window.setTimeout(() => setPrefSavedMsg(''), 3000);
  };

  const togglePrefFeature = (feat: string) => {
    setPrefFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const renderStaffListingRow = (item: PropertyListing, showDelete: boolean) => {
    const priv = getPrivateDetails(item.id);
    return (
      <div
        key={item.id}
        className="glass-subtle rounded-2xl p-4 flex flex-col lg:flex-row gap-4 items-stretch justify-between"
      >
        <div className="flex flex-col sm:flex-row gap-3.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => onSelectListing(item)}
            className="w-full sm:w-28 aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 cursor-pointer"
          >
            <PropertyMedia
              imageUrl={item.imageUrl}
              imageAlt={item.imageAlt}
              plateType={item.plateType}
              title={item.title}
              referenceCode={item.referenceCode}
            />
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-blue-700 dark:text-sky-300">{item.referenceCode}</span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  item.status === 'approved'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : item.status === 'pending'
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {LISTING_STATUS_LABELS[item.status]}
              </span>
              {item.isInternal && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-amber-600/20 text-amber-900 dark:text-amber-200">
                  <EyeOff className="w-3 h-3" />
                  <span>فایل داخلی</span>
                </span>
              )}
              {item.isConstructionUnit && (
                <span className="px-2 py-0.5 rounded-full font-semibold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  در حال ساخت
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 tabular-nums">
                <Eye className="w-3 h-3" />
                {formatPersianNumber(item.viewsCount)} بازدید
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectListing(item)}
              className="text-right text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 cursor-pointer block"
            >
              {item.title}
            </button>

            <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2 tabular-nums">
              <span>{PROPERTY_TYPE_LABELS[item.type]}</span>
              <span>·</span>
              <span>{item.neighborhood}</span>
              <span>·</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatTomanCompact(item.price)}
              </span>
              <span>·</span>
              <span>{item.areaLabel}</span>
            </div>

            {item.rejectionReason && item.status === 'rejected' && (
              <p className="text-xs text-rose-700 dark:text-rose-300">
                دلیل رد: {item.rejectionReason}
              </p>
            )}

            {/* Staff-Only Private Owner Info */}
            {priv && (
              <div className="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] sm:text-xs text-slate-800 dark:text-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300">
                  <Lock className="w-3 h-3" />
                  <span>مالک: {priv.ownerName}</span>
                </span>
                <a
                  href={`tel:${priv.ownerPhone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-sky-300 hover:underline tabular-nums"
                >
                  <Phone className="w-3 h-3" />
                  <span dir="ltr">{priv.ownerPhone}</span>
                </a>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 tabular-nums">
                  <MapPin className="w-3 h-3" />
                  <span dir="ltr">
                    {toPersianDigits(priv.exactLat.toFixed(4))}, {toPersianDigits(priv.exactLng.toFixed(4))}
                  </span>
                </span>
                {priv.ownerNote && (
                  <span className="text-slate-600 dark:text-slate-300 w-full">
                    یادداشت: {priv.ownerNote}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap lg:flex-col items-stretch lg:items-end justify-center gap-2 shrink-0">
          {item.status !== 'approved' && (
            <button
              type="button"
              onClick={() => approveListing(item.id)}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>تأیید و انتشار</span>
            </button>
          )}
          {item.status !== 'rejected' && (
            <button
              type="button"
              onClick={() => {
                setRejectingId(item.id);
                setRejectReason('');
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>رد آگهی</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleInternalListing(item.id)}
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium rounded-xl bg-white/75 dark:bg-slate-800/75 border border-slate-300/60 dark:border-white/15 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
          >
            {item.isInternal ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{item.isInternal ? 'تبدیل به عمومی' : 'علامت داخلی'}</span>
          </button>
          {showDelete && (
            <button
              type="button"
              onClick={() => deleteListing(item.id)}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium rounded-xl text-rose-700 dark:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف</span>
            </button>
          )}
        </div>

        {/* Inline Reject Reason Input */}
        {rejectingId === item.id && (
          <div className="w-full lg:col-span-full flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-900/[0.08] dark:border-white/[0.1]">
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="دلیل رد کردن آگهی (به مالک نمایش داده می‌شود)..."
              className="glass-input flex-1 h-9 px-3 text-xs rounded-lg"
            />
            <button
              type="button"
              onClick={() => {
                rejectListing(item.id, rejectReason);
                setRejectingId(null);
              }}
              className="px-3.5 h-9 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
            >
              ثبت رد
            </button>
            <button
              type="button"
              onClick={() => setRejectingId(null)}
              className="px-3 h-9 rounded-lg glass-subtle text-xs font-medium cursor-pointer"
            >
              انصراف
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderVisitRequestsTable = (editable: boolean) => {
    if (visibleVisitRequests.length === 0) {
      return (
        <div className="glass-subtle rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          هنوز درخواست بازدید یا مشاوره‌ای ثبت نشده است.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {visibleVisitRequests.map((req) => (
          <div
            key={req.id}
            className="glass-subtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-white">{req.listingTitle}</span>
                <span className="text-slate-500 dark:text-slate-400">({req.listingRef})</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    req.status === 'confirmed'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : req.status === 'new'
                        ? 'bg-blue-500/15 text-blue-700 dark:text-sky-300'
                        : req.status === 'following'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {VISIT_STATUS_LABELS[req.status]}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{req.message}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <span>نام: {req.visitorName}</span>
                <span dir="ltr">{req.visitorPhone}</span>
                {req.preferredTime && <span>زمان پیشنهادی: {req.preferredTime}</span>}
              </div>
            </div>

            {editable && (
              <select
                aria-label="تغییر وضعیت درخواست"
                value={req.status}
                onChange={(e) => updateVisitRequestStatus(req.id, e.target.value as VisitRequestStatus)}
                className="glass-input h-9 px-3 text-xs font-medium rounded-xl cursor-pointer shrink-0"
              >
                {Object.entries(VISIT_STATUS_LABELS).map(([val, label]) => (
                  <option key={val} value={val} className="bg-white dark:bg-slate-900">
                    {label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <section id="account-page" aria-label="حساب کاربری و پنل نقش‌ها" className="pt-6 sm:pt-8 pb-8">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 space-y-5">
        {/* Local Preview Notice (Honest about Firebase being declined) */}
        <div className="rounded-2xl px-4 py-3 bg-blue-500/10 dark:bg-sky-500/12 border border-blue-500/25 text-xs leading-relaxed text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong>حالت پیش‌نمایش محلی (داده‌های نمونه در مرورگر):</strong> به دلیل رد شدن راه‌اندازی Firebase، اتصال ابری فعال نیست و رمز عبوری ذخیره نمی‌شود. تمامی قواعد دسترسی، جداسازی اطلاعات مالک و مختصات دقیق برای بررسی در این نسخه پیاده‌سازی شده است.
          </div>
        </div>

        {/* SIGNED OUT VIEW */}
        {!currentUser ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6">
              <MacWindow
                title={authTab === 'login' ? 'ورود به حساب کاربری' : 'ثبت‌نام کاربر جدید'}
                subtitle="فقط خریدار یا مالک / سازنده"
                bodyClassName="p-5 sm:p-7 space-y-5"
              >
                <SegmentedControl
                  options={[
                    { value: 'login', label: 'ورود با ایمیل' },
                    { value: 'signup', label: 'ثبت‌نام (خریدار / مالک)' },
                  ]}
                  value={authTab}
                  onChange={(v) => {
                    setAuthTab(v);
                    setAuthError('');
                  }}
                  layoutId="auth-mode-tabs"
                  ariaLabel="حالت ورود یا ثبت‌نام"
                  fullWidthOnMobile
                />

                {authError && (
                  <div className="rounded-xl p-3 bg-rose-500/12 border border-rose-500/30 text-xs text-rose-800 dark:text-rose-200">
                    {authError}
                  </div>
                )}

                {authTab === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                        ایمیل حساب کاربری
                      </label>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="example@email.com"
                        className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
                        dir="ltr"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mac-btn-primary w-full h-11 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      ورود (پیش‌نمایش محلی)
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
                        انتخاب نوع حساب (نقش مشاور و مدیر فقط توسط مدیر اصلی تعیین می‌شود)
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSignupRole('buyer')}
                          className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                            signupRole === 'buyer'
                              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent'
                              : 'glass-subtle text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          خریدار
                        </button>
                        <button
                          type="button"
                          onClick={() => setSignupRole('owner')}
                          className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                            signupRole === 'owner'
                              ? 'bg-gradient-to-l from-blue-600 to-indigo-600 text-white border-transparent'
                              : 'glass-subtle text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          مالک / سازنده
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                        نام و نام خانوادگی
                      </label>
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          ایمیل
                        </label>
                        <input
                          type="email"
                          required
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          className="glass-input w-full h-11 px-3.5 text-sm rounded-xl"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          شماره تماس
                        </label>
                        <input
                          type="tel"
                          required
                          value={signupPhone}
                          onChange={(e) => setSignupPhone(e.target.value)}
                          placeholder="۰۹۱۳..."
                          className="glass-input w-full h-11 px-3.5 text-sm rounded-xl tabular-nums"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="mac-btn-primary w-full h-11 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      ایجاد حساب کاربری
                    </button>
                  </form>
                )}
              </MacWindow>
            </div>

            {/* Quick Demo Account Selector */}
            <div className="lg:col-span-6">
              <MacWindow
                title="ورود سریع به پنل‌های نمونه"
                subtitle="برای بررسی هر ۴ نقش و قواعد دسترسی"
                bodyClassName="p-5 sm:p-6 space-y-3"
              >
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  برای تست سریع محدودیت‌های نمایش آگهی، فایل داخلی، اطلاعات مالک و مختصات دقیق، یکی از حساب‌های نمونه زیر را انتخاب کنید:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {users
                    .filter((u) => u.isSample)
                    .map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => switchDemoUser(user.id)}
                        className="text-right glass-subtle rounded-2xl p-3.5 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer space-y-1 border border-white/70 dark:border-white/10"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-blue-700 dark:text-sky-300">
                            {ROLE_LABELS[user.role]}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900/[0.06] dark:bg-white/10 text-slate-600 dark:text-slate-300">
                            نمونه
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {user.email}
                        </div>
                      </button>
                    ))}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>بازنشانی داده‌های نمونه</span>
                  </button>
                </div>
              </MacWindow>
            </div>
          </div>
        ) : (
          /* SIGNED IN VIEW */
          <div className="space-y-5">
            {/* Active User Header */}
            <div className="glass-panel rounded-[24px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                      {currentUser.name}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-700 dark:text-sky-300 border border-blue-500/25">
                      نقش: {ROLE_LABELS[role]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5" dir="ltr">
                    {currentUser.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl glass-subtle hover:bg-white/75 dark:hover:bg-slate-800/75 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی نمونه</span>
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25 hover:bg-rose-500/20 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج از حساب</span>
                </button>
              </div>
            </div>

            {/* ADMIN PANEL */}
            {role === 'admin' && (
              <MacWindow
                title="پنل مدیریت کل املاک اصفهان"
                subtitle="مدیریت کاربران، تأیید آگهی‌ها، فایل‌های داخلی و گزارش بازدید"
                bodyClassName="p-4 sm:p-6 space-y-5"
              >
                <SegmentedControl
                  options={[
                    { value: 'reports', label: 'گزارش‌ها', icon: <BarChart3 className="w-4 h-4" /> },
                    {
                      value: 'listings',
                      label: `همه املاک (${formatPersianNumber(allListings.length)})`,
                      icon: <Building2 className="w-4 h-4" />,
                    },
                    {
                      value: 'users',
                      label: `کاربران (${formatPersianNumber(users.length)})`,
                      icon: <Users className="w-4 h-4" />,
                    },
                    {
                      value: 'requests',
                      label: `درخواست‌ها (${formatPersianNumber(visibleVisitRequests.length)})`,
                      icon: <Phone className="w-4 h-4" />,
                    },
                    { value: 'add', label: 'ثبت ملک جدید', icon: <Plus className="w-4 h-4" /> },
                  ]}
                  value={adminTab}
                  onChange={setAdminTab}
                  layoutId="admin-panel-tabs"
                  ariaLabel="تب‌های پنل مدیر"
                  fullWidthOnMobile
                />

                {adminTab === 'reports' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                      {[
                        { label: 'مجموع بازدیدها', value: formatPersianNumber(adminStats.totalViews), color: 'text-blue-700 dark:text-sky-300' },
                        { label: 'تأییدشده عمومی', value: formatPersianNumber(adminStats.approvedCount), color: 'text-emerald-700 dark:text-emerald-300' },
                        { label: 'در انتظار تأیید', value: formatPersianNumber(adminStats.pendingCount), color: 'text-amber-700 dark:text-amber-300' },
                        { label: 'فایل داخلی', value: formatPersianNumber(adminStats.internalCount), color: 'text-orange-700 dark:text-orange-300' },
                        { label: 'رد شده', value: formatPersianNumber(adminStats.rejectedCount), color: 'text-rose-700 dark:text-rose-300' },
                      ].map((kpi) => (
                        <div key={kpi.label} className="glass-subtle rounded-2xl p-4">
                          <div className="text-xs text-slate-600 dark:text-slate-300">{kpi.label}</div>
                          <div className={`text-2xl font-bold tabular-nums mt-1 ${kpi.color}`}>
                            {kpi.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="glass-subtle rounded-2xl p-4 sm:p-5 space-y-3">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        توزیع املاک و بازدیدها به تفکیک محله‌های اصفهان
                      </h2>
                      <div className="space-y-3">
                        {adminStats.byDistrict.map((d) => {
                          const maxViews = Math.max(1, ...adminStats.byDistrict.map((x) => x.views));
                          const widthPct = Math.round((d.views / maxViews) * 100);
                          return (
                            <div key={d.name} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-800 dark:text-slate-100">
                                  {d.name}
                                </span>
                                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                                  {formatPersianNumber(d.count)} ملک · {formatPersianNumber(d.views)} بازدید
                                </span>
                              </div>
                              <div className="h-2.5 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-l from-blue-600 to-indigo-500"
                                  style={{ width: `${Math.max(4, widthPct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'listings' && (
                  <div className="space-y-3">
                    {allListings.map((item) => renderStaffListingRow(item, true))}
                  </div>
                )}

                {adminTab === 'users' && (
                  <div className="space-y-3">
                    {roleFeedback && (
                      <div className="rounded-xl p-3 bg-blue-500/12 border border-blue-500/25 text-xs text-slate-800 dark:text-slate-100">
                        {roleFeedback}
                      </div>
                    )}
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className="glass-subtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {u.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-700 dark:text-sky-300">
                              {ROLE_LABELS[u.role]}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap gap-3">
                            <span dir="ltr">{u.email}</span>
                            <span dir="ltr" className="tabular-nums">{u.phone}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {u.role !== 'consultant' && u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = updateUserRole(u.id, 'consultant');
                                setRoleFeedback(res.ok ? `${u.name} به نقش مشاور ارتقا یافت.` : res.error || '');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>ارتقا به مشاور</span>
                            </button>
                          )}
                          {u.role === 'consultant' && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = updateUserRole(u.id, 'buyer');
                                setRoleFeedback(res.ok ? `نقش ${u.name} به خریدار تغییر کرد.` : res.error || '');
                              }}
                              className="px-3 py-1.5 text-xs font-medium rounded-xl glass-subtle text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              تغییر به خریدار
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'requests' && renderVisitRequestsTable(true)}
                {adminTab === 'add' && <AddPropertyForm onSuccess={() => setAdminTab('listings')} />}
              </MacWindow>
            )}

            {/* CONSULTANT PANEL */}
            {role === 'consultant' && (
              <MacWindow
                title="پنل مشاور املاک"
                subtitle="بررسی و تأیید آگهی‌ها، دسترسی به اطلاعات مالک و پیگیری درخواست‌های بازدید"
                bodyClassName="p-4 sm:p-6 space-y-5"
              >
                <SegmentedControl
                  options={[
                    {
                      value: 'review',
                      label: `صف بررسی (${formatPersianNumber(
                        allListings.filter((l) => l.status === 'pending').length
                      )})`,
                    },
                    {
                      value: 'listings',
                      label: `همه فایل‌ها (${formatPersianNumber(allListings.length)})`,
                    },
                    {
                      value: 'requests',
                      label: `درخواست‌ها (${formatPersianNumber(visibleVisitRequests.length)})`,
                    },
                    { value: 'add', label: 'ثبت ملک جدید' },
                  ]}
                  value={consultantTab}
                  onChange={setConsultantTab}
                  layoutId="consultant-panel-tabs"
                  ariaLabel="تب‌های پنل مشاور"
                  fullWidthOnMobile
                />

                {consultantTab === 'review' && (
                  <div className="space-y-3">
                    {allListings.filter((l) => l.status === 'pending').length === 0 ? (
                      <div className="glass-subtle rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                        همه آگهی‌های ارسالی بررسی شده‌اند.
                      </div>
                    ) : (
                      allListings
                        .filter((l) => l.status === 'pending')
                        .map((item) => renderStaffListingRow(item, false))
                    )}
                  </div>
                )}

                {consultantTab === 'listings' && (
                  <div className="space-y-3">
                    {allListings.map((item) => renderStaffListingRow(item, false))}
                  </div>
                )}

                {consultantTab === 'requests' && renderVisitRequestsTable(true)}
                {consultantTab === 'add' && (
                  <AddPropertyForm onSuccess={() => setConsultantTab('listings')} />
                )}
              </MacWindow>
            )}

            {/* OWNER / BUILDER PANEL */}
            {role === 'owner' && (
              <MacWindow
                title="پنل مالک و سازنده"
                subtitle="ثبت ملک یا واحد در حال ساخت و پیگیری وضعیت تأیید"
                bodyClassName="p-4 sm:p-6 space-y-5"
              >
                <SegmentedControl
                  options={[
                    {
                      value: 'mine',
                      label: `املاک ثبت‌شده من (${formatPersianNumber(mySubmittedListings.length)})`,
                    },
                    { value: 'add', label: 'ثبت ملک / واحد در حال ساخت' },
                  ]}
                  value={ownerTab}
                  onChange={setOwnerTab}
                  layoutId="owner-panel-tabs"
                  ariaLabel="تب‌های پنل مالک"
                  fullWidthOnMobile
                />

                {ownerTab === 'mine' && (
                  <div className="space-y-3">
                    {mySubmittedListings.length === 0 ? (
                      <div className="glass-subtle rounded-2xl p-8 text-center space-y-3">
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          هنوز ملکی ثبت نکرده‌اید. از تب «ثبت ملک» اطلاعات و موقعیت نقشه را ارسال کنید.
                        </p>
                        <button
                          type="button"
                          onClick={() => setOwnerTab('add')}
                          className="mac-btn-primary px-5 py-2.5 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          ثبت اولین ملک
                        </button>
                      </div>
                    ) : (
                      mySubmittedListings.map((item) => (
                        <div
                          key={item.id}
                          className="glass-subtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-semibold text-blue-700 dark:text-sky-300">
                                {item.referenceCode}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  item.status === 'approved'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : item.status === 'pending'
                                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {LISTING_STATUS_LABELS[item.status]}
                              </span>
                              {item.isConstructionUnit && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                                  واحد در حال ساخت
                                </span>
                              )}
                            </div>
                            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                              {item.neighborhood} · {item.areaLabel} · {formatTomanCompact(item.price)}
                            </div>
                            {item.constructionConditions && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                شرایط: {item.constructionConditions}
                              </p>
                            )}
                            {item.rejectionReason && item.status === 'rejected' && (
                              <p className="text-xs text-rose-700 dark:text-rose-300">
                                دلیل رد: {item.rejectionReason}
                              </p>
                            )}
                          </div>
                          {item.status === 'approved' && !item.isInternal && (
                            <button
                              type="button"
                              onClick={() => onSelectListing(item)}
                              className="px-4 py-2 text-xs font-semibold rounded-xl glass-panel cursor-pointer shrink-0"
                            >
                              مشاهده در سایت
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {ownerTab === 'add' && <AddPropertyForm onSuccess={() => setOwnerTab('mine')} />}
              </MacWindow>
            )}

            {/* BUYER PANEL */}
            {role === 'buyer' && (
              <MacWindow
                title="پنل خریدار"
                subtitle="علاقه‌مندی‌ها، ثبت بودجه و ویژگی‌های دلخواه، و مشاهده املاک منطبق"
                bodyClassName="p-4 sm:p-6 space-y-5"
              >
                <SegmentedControl
                  options={[
                    {
                      value: 'favorites',
                      label: `علاقه‌مندی‌ها (${formatPersianNumber(favoriteListings.length)})`,
                      icon: <Heart className="w-4 h-4" />,
                    },
                    {
                      value: 'preferences',
                      label: 'بودجه و املاک منطبق',
                      icon: <Sparkles className="w-4 h-4" />,
                    },
                    {
                      value: 'requests',
                      label: `درخواست‌های بازدید (${formatPersianNumber(visibleVisitRequests.length)})`,
                    },
                  ]}
                  value={buyerTab}
                  onChange={setBuyerTab}
                  layoutId="buyer-panel-tabs"
                  ariaLabel="تب‌های پنل خریدار"
                  fullWidthOnMobile
                />

                {buyerTab === 'favorites' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favoriteListings.length === 0 ? (
                      <div className="md:col-span-2 lg:col-span-3 glass-subtle rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                        هنوز ملکی را به علاقه‌مندی‌ها اضافه نکرده‌اید. روی آیکون قلب در کارت‌ها یا صفحه جزئیات کلیک کنید.
                      </div>
                    ) : (
                      favoriteListings.map((item) => (
                        <div key={item.id} className="glass-subtle rounded-2xl p-3 flex flex-col gap-3">
                          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800">
                            <PropertyMedia
                              imageUrl={item.imageUrl}
                              imageAlt={item.imageAlt}
                              plateType={item.plateType}
                              title={item.title}
                              referenceCode={item.referenceCode}
                            />
                          </div>
                          <div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {item.neighborhood} · {item.areaLabel}
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-1">
                              {item.title}
                            </h3>
                            <div className="text-sm font-bold text-blue-700 dark:text-sky-300 mt-1 tabular-nums">
                              {formatTomanCompact(item.price)}
                            </div>
                          </div>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-slate-900/[0.06] dark:border-white/[0.08]">
                            <button
                              type="button"
                              onClick={() => onSelectListing(item)}
                              className="mac-btn-primary px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              مشاهده جزئیات
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(item.id)}
                              className="px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {buyerTab === 'preferences' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <form onSubmit={handleSavePreferences} className="lg:col-span-5 space-y-4">
                      {prefSavedMsg && (
                        <div className="rounded-xl p-3 bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-200">
                          {prefSavedMsg}
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                          حداکثر بودجه خرید (میلیارد تومان)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={prefBudget}
                          onChange={(e) => setPrefBudget(e.target.value)}
                          className="glass-input w-full h-10 px-3 text-sm rounded-xl tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                            محله مدنظر
                          </label>
                          <select
                            value={prefHood}
                            onChange={(e) => setPrefHood(e.target.value as Neighborhood | 'all')}
                            className="glass-input w-full h-10 px-2.5 text-xs rounded-xl"
                          >
                            <option value="all" className="bg-white dark:bg-slate-900">همه محله‌ها</option>
                            {NEIGHBORHOOD_OPTIONS.map((h) => (
                              <option key={h.name} value={h.name} className="bg-white dark:bg-slate-900">
                                {h.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                            نوع ملک
                          </label>
                          <select
                            value={prefType}
                            onChange={(e) => setPrefType(e.target.value as PropertyType | 'all')}
                            className="glass-input w-full h-10 px-2.5 text-xs rounded-xl"
                          >
                            <option value="all" className="bg-white dark:bg-slate-900">همه انواع</option>
                            {Object.entries(PROPERTY_TYPE_LABELS).map(([k, l]) => (
                              <option key={k} value={k} className="bg-white dark:bg-slate-900">
                                {l}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                            حداقل متراژ (متر)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={prefMinArea}
                            onChange={(e) => setPrefMinArea(e.target.value)}
                            className="glass-input w-full h-10 px-3 text-sm rounded-xl tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                            حداقل خواب
                          </label>
                          <select
                            value={prefMinBeds}
                            onChange={(e) => setPrefMinBeds(Number(e.target.value))}
                            className="glass-input w-full h-10 px-2.5 text-xs rounded-xl"
                          >
                            <option value={0} className="bg-white dark:bg-slate-900">فرقی ندارد</option>
                            <option value={2} className="bg-white dark:bg-slate-900">۲ خواب به بالا</option>
                            <option value={3} className="bg-white dark:bg-slate-900">۳ خواب به بالا</option>
                            <option value={4} className="bg-white dark:bg-slate-900">۴ خواب به بالا</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
                          ویژگی‌های دلخواه
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {BUYER_FEATURES.map((feat) => {
                            const active = prefFeatures.includes(feat);
                            return (
                              <button
                                key={feat}
                                type="button"
                                onClick={() => togglePrefFeature(feat)}
                                className={`px-2.5 py-1 text-xs rounded-lg border cursor-pointer ${
                                  active
                                    ? 'bg-blue-600 text-white border-transparent'
                                    : 'glass-subtle text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {feat}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="mac-btn-primary w-full h-10 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        ذخیره بودجه و ترجیحات
                      </button>
                    </form>

                    <div className="lg:col-span-7 space-y-3">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        املاک تأییدشده منطبق با نیاز شما
                      </h2>
                      {buyerMatches.map(({ item, score }) => (
                        <div
                          key={item.id}
                          className="glass-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-bold text-blue-700 dark:text-sky-300 tabular-nums">
                                تطبیق {formatPersianNumber(score)}٪
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {item.neighborhood} · {item.areaLabel}
                              </span>
                            </div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                              {formatTomanCompact(item.price)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectListing(item)}
                            className="mac-btn-primary px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer shrink-0"
                          >
                            مشاهده
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {buyerTab === 'requests' && renderVisitRequestsTable(false)}
              </MacWindow>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
