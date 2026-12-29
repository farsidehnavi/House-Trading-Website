import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  computeApproxOffset,
  INITIAL_BUYER_PROFILES,
  INITIAL_SAMPLE_LISTINGS,
  INITIAL_SAMPLE_PRIVATE_DETAILS,
  INITIAL_SAMPLE_VISIT_REQUESTS,
  SAMPLE_USERS,
} from '../data/sampleListings';
import {
  AccountRole,
  AppUser,
  BuyerProfile,
  ListingPrivateDetails,
  PropertyListing,
  SignupRole,
  UserRole,
  VisitRequest,
  VisitRequestStatus,
} from '../types/realEstate';
import { toPersianDigits } from '../utils/persianFormat';

const STORE_STORAGE_KEY = 'kestrel_isfahan_local_store_v1';

interface PersistedStore {
  users: AppUser[];
  currentUserId: string | null;
  listings: PropertyListing[];
  privateDetailsByListingId: Record<string, ListingPrivateDetails>;
  visitRequests: VisitRequest[];
  buyerProfiles: Record<string, BuyerProfile>;
  favoriteIdsByUserId: Record<string, string[]>;
  contactedListingIds: string[];
}

function buildInitialStore(): PersistedStore {
  return {
    users: SAMPLE_USERS,
    currentUserId: null,
    listings: INITIAL_SAMPLE_LISTINGS,
    privateDetailsByListingId: INITIAL_SAMPLE_PRIVATE_DETAILS,
    visitRequests: INITIAL_SAMPLE_VISIT_REQUESTS,
    buyerProfiles: INITIAL_BUYER_PROFILES,
    favoriteIdsByUserId: {
      'user-buyer-1': ['isf-jolfa-sky', 'isf-moshtagh-terrace'],
      guest: [],
    },
    contactedListingIds: [],
  };
}

function loadStore(): PersistedStore {
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return buildInitialStore();
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    if (!parsed || !Array.isArray(parsed.listings) || !Array.isArray(parsed.users)) {
      return buildInitialStore();
    }
    return {
      users: parsed.users.length > 0 ? parsed.users : SAMPLE_USERS,
      currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : null,
      listings: parsed.listings.length > 0 ? parsed.listings : INITIAL_SAMPLE_LISTINGS,
      privateDetailsByListingId:
        parsed.privateDetailsByListingId && typeof parsed.privateDetailsByListingId === 'object'
          ? parsed.privateDetailsByListingId
          : INITIAL_SAMPLE_PRIVATE_DETAILS,
      visitRequests: Array.isArray(parsed.visitRequests)
        ? parsed.visitRequests
        : INITIAL_SAMPLE_VISIT_REQUESTS,
      buyerProfiles:
        parsed.buyerProfiles && typeof parsed.buyerProfiles === 'object'
          ? parsed.buyerProfiles
          : INITIAL_BUYER_PROFILES,
      favoriteIdsByUserId:
        parsed.favoriteIdsByUserId && typeof parsed.favoriteIdsByUserId === 'object'
          ? parsed.favoriteIdsByUserId
          : {},
      contactedListingIds: Array.isArray(parsed.contactedListingIds)
        ? parsed.contactedListingIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return buildInitialStore();
  }
}

export interface NewListingInput {
  title: string;
  type: PropertyListing['type'];
  neighborhood: PropertyListing['neighborhood'];
  address: string;
  price: number;
  areaSqm: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  parkingOrFrontage: string;
  zoning: string;
  summary: string;
  description: string;
  highlights: string[];
  isConstructionUnit?: boolean;
  constructionConditions?: string;
  isInternal?: boolean;
  publishImmediately?: boolean;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerNote?: string;
  exactLat: number;
  exactLng: number;
}

export interface SubmitVisitRequestInput {
  listingId: string;
  visitorName: string;
  visitorPhone: string;
  visitorEmail?: string;
  message: string;
  preferredTime?: string;
}

interface AppStoreContextValue {
  users: AppUser[];
  currentUser: AppUser | null;
  role: UserRole;
  isStaff: boolean;
  isAdmin: boolean;
  allListings: PropertyListing[];
  publicListings: PropertyListing[];
  visibleListings: PropertyListing[];
  mySubmittedListings: PropertyListing[];
  favoriteIds: string[];
  favoriteListings: PropertyListing[];
  visitRequests: VisitRequest[];
  visibleVisitRequests: VisitRequest[];
  contactedListingIds: string[];
  currentBuyerProfile: BuyerProfile | null;
  getPrivateDetails: (listingId: string) => ListingPrivateDetails | null;
  hasRevealedConsultantPhone: (listingId: string) => boolean;
  signInByEmail: (email: string) => { ok: boolean; error?: string };
  registerAccount: (input: {
    name: string;
    email: string;
    phone: string;
    role: SignupRole;
  }) => { ok: boolean; error?: string };
  switchDemoUser: (userId: string | null) => void;
  signOut: () => void;
  toggleFavorite: (listingId: string) => void;
  submitVisitRequest: (input: SubmitVisitRequestInput) => { ok: boolean; error?: string };
  updateVisitRequestStatus: (requestId: string, status: VisitRequestStatus) => void;
  createListing: (input: NewListingInput) => { ok: boolean; listingId?: string; error?: string };
  approveListing: (listingId: string) => void;
  rejectListing: (listingId: string, reason: string) => void;
  toggleInternalListing: (listingId: string) => void;
  deleteListing: (listingId: string) => void;
  incrementListingView: (listingId: string) => void;
  updateUserRole: (userId: string, nextRole: AccountRole) => { ok: boolean; error?: string };
  saveBuyerProfile: (profile: Omit<BuyerProfile, 'userId' | 'updatedAt'>) => void;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<PersistedStore>(loadStore);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Storage full or unavailable
    }
  }, [store]);

  const currentUser = useMemo(() => {
    if (!store.currentUserId) return null;
    return store.users.find((u) => u.id === store.currentUserId) ?? null;
  }, [store.users, store.currentUserId]);

  const role: UserRole = currentUser ? currentUser.role : 'guest';
  const isAdmin = role === 'admin';
  const isStaff = role === 'admin' || role === 'consultant';

  // Strictly approved & non-internal public listings
  const publicListings = useMemo(
    () => store.listings.filter((item) => item.status === 'approved' && !item.isInternal),
    [store.listings]
  );

  // Listings visible on maps/search/spotlight for the current user
  const visibleListings = useMemo(() => {
    if (isStaff) {
      return store.listings;
    }
    return publicListings;
  }, [isStaff, store.listings, publicListings]);

  // Listings created by the signed-in owner/builder/user (includes pending & rejected)
  const mySubmittedListings = useMemo(() => {
    if (!currentUser) return [];
    return store.listings.filter((item) => item.createdByUserId === currentUser.id);
  }, [store.listings, currentUser]);

  const favoriteKey = currentUser ? currentUser.id : 'guest';
  const favoriteIds = useMemo(
    () => store.favoriteIdsByUserId[favoriteKey] ?? [],
    [store.favoriteIdsByUserId, favoriteKey]
  );

  const favoriteListings = useMemo(
    () =>
      favoriteIds
        .map((id) => visibleListings.find((l) => l.id === id))
        .filter((l): l is PropertyListing => Boolean(l)),
    [favoriteIds, visibleListings]
  );

  const visibleVisitRequests = useMemo(() => {
    if (isStaff) return store.visitRequests;
    if (!currentUser) return [];
    return store.visitRequests.filter((req) => req.userId === currentUser.id);
  }, [isStaff, store.visitRequests, currentUser]);

  const currentBuyerProfile = useMemo(() => {
    if (!currentUser) return null;
    return store.buyerProfiles[currentUser.id] ?? null;
  }, [store.buyerProfiles, currentUser]);

  // Owner details & exact coordinates are strictly staff-only
  const getPrivateDetails = useCallback(
    (listingId: string): ListingPrivateDetails | null => {
      if (!isStaff) return null;
      return store.privateDetailsByListingId[listingId] ?? null;
    },
    [isStaff, store.privateDetailsByListingId]
  );

  // Consultant phone stays hidden until visitor submits the contact form for that listing
  // (or is staff reviewing the listing)
  const hasRevealedConsultantPhone = useCallback(
    (listingId: string): boolean => {
      if (isStaff) return true;
      return store.contactedListingIds.includes(listingId);
    },
    [isStaff, store.contactedListingIds]
  );

  const signInByEmail = useCallback(
    (rawEmail: string) => {
      const normalized = rawEmail.trim().toLowerCase();
      if (!normalized) {
        return { ok: false, error: 'لطفاً نشانی ایمیل را وارد کنید.' };
      }
      const match = store.users.find((u) => u.email.toLowerCase() === normalized);
      if (!match) {
        return {
          ok: false,
          error: 'حسابی با این ایمیل یافت نشد. می‌توانید از بخش ثبت‌نام حساب جدید بسازید یا یکی از حساب‌های نمونه را انتخاب کنید.',
        };
      }
      setStore((prev) => ({ ...prev, currentUserId: match.id }));
      return { ok: true };
    },
    [store.users]
  );

  // Signup strictly permits ONLY 'buyer' or 'owner' — never 'consultant' or 'admin'
  const registerAccount = useCallback(
    (input: { name: string; email: string; phone: string; role: SignupRole }) => {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const phone = input.phone.trim();

      if (name.length < 2) {
        return { ok: false, error: 'لطفاً نام و نام خانوادگی معتبر وارد کنید.' };
      }
      if (!email || !email.includes('@')) {
        return { ok: false, error: 'لطفاً نشانی ایمیل معتبر وارد کنید.' };
      }
      if (phone.length < 8) {
        return { ok: false, error: 'لطفاً شماره تماس معتبر وارد کنید.' };
      }
      const safeRole: SignupRole = input.role === 'owner' ? 'owner' : 'buyer';
      const exists = store.users.some((u) => u.email.toLowerCase() === email);
      if (exists) {
        return { ok: false, error: 'این ایمیل قبلاً ثبت شده است. لطفاً وارد حساب خود شوید.' };
      }

      const newUser: AppUser = {
        id: `user-${Date.now()}`,
        name,
        email,
        phone,
        role: safeRole,
        createdAt: Date.now(),
      };
      setStore((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }));
      return { ok: true };
    },
    [store.users]
  );

  const switchDemoUser = useCallback((userId: string | null) => {
    setStore((prev) => ({ ...prev, currentUserId: userId }));
  }, []);

  const signOut = useCallback(() => {
    setStore((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const toggleFavorite = useCallback(
    (listingId: string) => {
      setStore((prev) => {
        const key = prev.currentUserId ?? 'guest';
        const current = prev.favoriteIdsByUserId[key] ?? [];
        const next = current.includes(listingId)
          ? current.filter((id) => id !== listingId)
          : [listingId, ...current];
        return {
          ...prev,
          favoriteIdsByUserId: {
            ...prev.favoriteIdsByUserId,
            [key]: next,
          },
        };
      });
    },
    []
  );

  const submitVisitRequest = useCallback(
    (input: SubmitVisitRequestInput) => {
      const visitorName = input.visitorName.trim();
      const visitorPhone = input.visitorPhone.trim();
      const message = input.message.trim();

      if (visitorName.length < 2) {
        return { ok: false, error: 'لطفاً نام خود را وارد کنید.' };
      }
      if (visitorPhone.length < 8) {
        return { ok: false, error: 'لطفاً شماره تماس معتبر وارد کنید.' };
      }
      const listing = store.listings.find((l) => l.id === input.listingId);
      if (!listing) {
        return { ok: false, error: 'ملک مورد نظر یافت نشد.' };
      }

      const newReq: VisitRequest = {
        id: `vr-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        listingRef: listing.referenceCode,
        visitorName,
        visitorPhone,
        visitorEmail: input.visitorEmail?.trim() || undefined,
        message: message || 'درخواست مشاوره و هماهنگی بازدید حضوری.',
        preferredTime: input.preferredTime?.trim() || undefined,
        userId: currentUser?.id,
        status: 'new',
        createdAt: Date.now(),
      };

      setStore((prev) => ({
        ...prev,
        visitRequests: [newReq, ...prev.visitRequests],
        contactedListingIds: prev.contactedListingIds.includes(listing.id)
          ? prev.contactedListingIds
          : [...prev.contactedListingIds, listing.id],
      }));

      return { ok: true };
    },
    [store.listings, currentUser]
  );

  const updateVisitRequestStatus = useCallback(
    (requestId: string, status: VisitRequestStatus) => {
      if (!isStaff) return;
      setStore((prev) => ({
        ...prev,
        visitRequests: prev.visitRequests.map((req) =>
          req.id === requestId ? { ...req, status } : req
        ),
      }));
    },
    [isStaff]
  );

  const createListing = useCallback(
    (input: NewListingInput) => {
      if (!currentUser || role === 'buyer') {
        return { ok: false, error: 'فقط مالک/سازنده، مشاور و مدیر مجاز به ثبت ملک هستند.' };
      }
      const title = input.title.trim();
      const address = input.address.trim();
      const ownerName = input.ownerName.trim();
      const ownerPhone = input.ownerPhone.trim();

      if (title.length < 4) {
        return { ok: false, error: 'عنوان ملک باید حداقل ۴ کاراکتر باشد.' };
      }
      if (address.length < 4) {
        return { ok: false, error: 'لطفاً محدوده آدرس ملک را وارد کنید.' };
      }
      if (!Number.isFinite(input.price) || input.price <= 0) {
        return { ok: false, error: 'قیمت پیشنهادی باید عددی بزرگ‌تر از صفر باشد.' };
      }
      if (!Number.isFinite(input.areaSqm) || input.areaSqm <= 0) {
        return { ok: false, error: 'متراژ باید عددی بزرگ‌تر از صفر باشد.' };
      }
      if (ownerName.length < 2 || ownerPhone.length < 8) {
        return { ok: false, error: 'لطفاً نام و شماره تماس مالک را کامل وارد کنید.' };
      }

      const id = `isf-custom-${Date.now()}`;
      const numCode = 200 + store.listings.length + 1;
      const referenceCode = `ESF-${toPersianDigits(numCode)}`;
      const { approxLat, approxLng } = computeApproxOffset(id, input.exactLat, input.exactLng);

      // Owners always create pending, non-internal listings
      const status = isStaff && input.publishImmediately ? 'approved' : 'pending';
      const isInternal = isStaff ? Boolean(input.isInternal) : false;

      const assignedConsultant =
        role === 'consultant'
          ? {
              name: currentUser.name,
              role: 'مشاور املاک کسترل اصفهان',
              phone: currentUser.phone,
              email: currentUser.email,
            }
          : {
              name: 'سارا فرهادی',
              role: 'مشاور ارشد املاک مسکونی اصفهان',
              phone: '۰۳۱-۳۶۲۸۴۱۰۹',
              email: 'sara.farhadi@kestrel-isfahan.example',
            };

      const newListing: PropertyListing = {
        id,
        referenceCode,
        title,
        type: input.type,
        city: 'اصفهان',
        neighborhood: input.neighborhood,
        address,
        price: Math.round(input.price),
        listedDate: 'ثبت امروز',
        areaLabel: `${toPersianDigits(Math.round(input.areaSqm))} متر مربع`,
        areaSqm: Math.round(input.areaSqm),
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        yearBuilt: input.yearBuilt,
        parkingOrFrontage: input.parkingOrFrontage.trim() || 'هماهنگی هنگام بازدید',
        zoning: input.zoning.trim() || (input.isConstructionUnit ? 'در حال ساخت' : 'مسکونی'),
        estimatedMonthlyFee: 2_000_000,
        summary: input.summary.trim() || `${title} در ${input.neighborhood} اصفهان.`,
        description:
          input.description.trim() ||
          `ملک فروشی ثبت‌شده در منطقه ${input.neighborhood} اصفهان. برای دریافت اطلاعات تکمیلی و هماهنگی بازدید درخواست خود را ثبت کنید.`,
        highlights:
          input.highlights.filter((h) => h.trim()).length > 0
            ? input.highlights.filter((h) => h.trim())
            : ['سند و مدارک قابل بررسی در دفتر املاک'],
        imageAlt: `نقشه معماری ${title}`,
        plateType:
          input.type === 'land'
            ? 'topographic-parcel'
            : input.type === 'commercial'
              ? 'commercial-floorplan'
              : 'residence-elevation',
        approxLat,
        approxLng,
        status,
        isInternal,
        isConstructionUnit: Boolean(input.isConstructionUnit),
        constructionConditions: input.constructionConditions?.trim() || undefined,
        createdByUserId: currentUser.id,
        createdAt: Date.now(),
        viewsCount: 0,
        agent: assignedConsultant,
      };

      const privateDetails: ListingPrivateDetails = {
        listingId: id,
        ownerName,
        ownerPhone,
        ownerEmail: input.ownerEmail?.trim() || undefined,
        ownerNote: input.ownerNote?.trim() || undefined,
        exactLat: input.exactLat,
        exactLng: input.exactLng,
      };

      setStore((prev) => ({
        ...prev,
        listings: [newListing, ...prev.listings],
        privateDetailsByListingId: {
          ...prev.privateDetailsByListingId,
          [id]: privateDetails,
        },
      }));

      return { ok: true, listingId: id };
    },
    [currentUser, role, isStaff, store.listings.length]
  );

  const approveListing = useCallback(
    (listingId: string) => {
      if (!isStaff) return;
      setStore((prev) => ({
        ...prev,
        listings: prev.listings.map((item) =>
          item.id === listingId
            ? { ...item, status: 'approved', rejectionReason: undefined }
            : item
        ),
      }));
    },
    [isStaff]
  );

  const rejectListing = useCallback(
    (listingId: string, reason: string) => {
      if (!isStaff) return;
      setStore((prev) => ({
        ...prev,
        listings: prev.listings.map((item) =>
          item.id === listingId
            ? {
                ...item,
                status: 'rejected',
                rejectionReason: reason.trim() || 'نیاز به تکمیل اطلاعات یا مدارک ملک.',
              }
            : item
        ),
      }));
    },
    [isStaff]
  );

  const toggleInternalListing = useCallback(
    (listingId: string) => {
      if (!isStaff) return;
      setStore((prev) => ({
        ...prev,
        listings: prev.listings.map((item) =>
          item.id === listingId ? { ...item, isInternal: !item.isInternal } : item
        ),
      }));
    },
    [isStaff]
  );

  const deleteListing = useCallback(
    (listingId: string) => {
      if (!isAdmin) return;
      setStore((prev) => {
        const nextPrivate = { ...prev.privateDetailsByListingId };
        delete nextPrivate[listingId];
        return {
          ...prev,
          listings: prev.listings.filter((item) => item.id !== listingId),
          privateDetailsByListingId: nextPrivate,
        };
      });
    },
    [isAdmin]
  );

  const incrementListingView = useCallback((listingId: string) => {
    setStore((prev) => ({
      ...prev,
      listings: prev.listings.map((item) =>
        item.id === listingId ? { ...item, viewsCount: (item.viewsCount || 0) + 1 } : item
      ),
    }));
  }, []);

  const updateUserRole = useCallback(
    (userId: string, nextRole: AccountRole) => {
      if (!isAdmin) {
        return { ok: false, error: 'فقط مدیر مجاز به تغییر نقش کاربران است.' };
      }
      const target = store.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: 'کاربر یافت نشد.' };
      }
      if (target.role === 'admin' && nextRole !== 'admin') {
        const adminCount = store.users.filter((u) => u.role === 'admin').length;
        if (adminCount <= 1) {
          return { ok: false, error: 'نمی‌توان آخرین مدیر سیستم را تغییر نقش داد.' };
        }
      }
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)),
      }));
      return { ok: true };
    },
    [isAdmin, store.users]
  );

  const saveBuyerProfile = useCallback(
    (profile: Omit<BuyerProfile, 'userId' | 'updatedAt'>) => {
      if (!currentUser) return;
      setStore((prev) => ({
        ...prev,
        buyerProfiles: {
          ...prev.buyerProfiles,
          [currentUser.id]: {
            ...profile,
            userId: currentUser.id,
            updatedAt: Date.now(),
          },
        },
      }));
    },
    [currentUser]
  );

  const resetDemoData = useCallback(() => {
    setStore(buildInitialStore());
  }, []);

  const value = useMemo<AppStoreContextValue>(
    () => ({
      users: store.users,
      currentUser,
      role,
      isStaff,
      isAdmin,
      allListings: isStaff ? store.listings : [],
      publicListings,
      visibleListings,
      mySubmittedListings,
      favoriteIds,
      favoriteListings,
      visitRequests: isStaff ? store.visitRequests : [],
      visibleVisitRequests,
      contactedListingIds: store.contactedListingIds,
      currentBuyerProfile,
      getPrivateDetails,
      hasRevealedConsultantPhone,
      signInByEmail,
      registerAccount,
      switchDemoUser,
      signOut,
      toggleFavorite,
      submitVisitRequest,
      updateVisitRequestStatus,
      createListing,
      approveListing,
      rejectListing,
      toggleInternalListing,
      deleteListing,
      incrementListingView,
      updateUserRole,
      saveBuyerProfile,
      resetDemoData,
    }),
    [
      store.users,
      store.listings,
      store.visitRequests,
      store.contactedListingIds,
      currentUser,
      role,
      isStaff,
      isAdmin,
      publicListings,
      visibleListings,
      mySubmittedListings,
      favoriteIds,
      favoriteListings,
      visibleVisitRequests,
      currentBuyerProfile,
      getPrivateDetails,
      hasRevealedConsultantPhone,
      signInByEmail,
      registerAccount,
      switchDemoUser,
      signOut,
      toggleFavorite,
      submitVisitRequest,
      updateVisitRequestStatus,
      createListing,
      approveListing,
      rejectListing,
      toggleInternalListing,
      deleteListing,
      incrementListingView,
      updateUserRole,
      saveBuyerProfile,
      resetDemoData,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
