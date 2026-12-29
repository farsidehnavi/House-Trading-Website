export type PropertyType = 'apartment' | 'house' | 'land' | 'commercial';

export type Neighborhood =
  | 'چهارباغ بالا و جلفا'
  | 'مرداویج و شیخ صدوق'
  | 'عباس‌آباد و چهارباغ عباسی'
  | 'سپاهان‌شهر'
  | 'مشتاق و باغ‌غدیر';

export type BudgetRange =
  | 'any'
  | 'under-10b'
  | '10b-20b'
  | '20b-35b'
  | '35b-plus';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type ArchitecturalPlateType =
  | 'residence-elevation'
  | 'topographic-parcel'
  | 'commercial-floorplan';

export type UserRole = 'guest' | 'buyer' | 'owner' | 'consultant' | 'admin';
export type AccountRole = Exclude<UserRole, 'guest'>;
export type SignupRole = 'buyer' | 'owner';

export type ListingStatus = 'pending' | 'approved' | 'rejected';

export type VisitRequestStatus = 'new' | 'following' | 'confirmed' | 'closed';

/**
 * Public listing document. Contains ONLY approximate coordinates (approxLat/approxLng)
 * and zero owner contact details.
 */
export interface PropertyListing {
  id: string;
  referenceCode: string;
  title: string;
  type: PropertyType;
  city: 'اصفهان';
  neighborhood: Neighborhood;
  address: string;
  price: number;
  listedDate: string;
  areaLabel: string;
  areaSqm: number;
  bedrooms?: number;
  bathrooms?: number;
  lotSize?: string;
  zoning: string;
  yearBuilt?: number;
  parkingOrFrontage: string;
  estimatedMonthlyFee: number;
  summary: string;
  description: string;
  highlights: string[];
  imageUrl?: string;
  imageAlt: string;
  plateType?: ArchitecturalPlateType;
  approxLat: number;
  approxLng: number;
  status: ListingStatus;
  isInternal: boolean;
  isConstructionUnit?: boolean;
  constructionConditions?: string;
  rejectionReason?: string;
  createdByUserId: string;
  createdAt: number;
  viewsCount: number;
  isSample?: boolean;
  agent: {
    name: string;
    role: string;
    phone: string;
    email: string;
  };
}

/**
 * Staff-only private slice stored separately from public listing data.
 * Accessible only to admin and consultants.
 */
export interface ListingPrivateDetails {
  listingId: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerNote?: string;
  exactLat: number;
  exactLng: number;
}

export interface NeighborhoodInfo {
  name: Neighborhood;
  tagline: string;
  medianPriceLabel: string;
  basePricePerSqm: number;
  highlights: string;
  centerLat: number;
  centerLng: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AccountRole;
  createdAt: number;
  isSample?: boolean;
}

export interface VisitRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  listingRef: string;
  visitorName: string;
  visitorPhone: string;
  visitorEmail?: string;
  message: string;
  preferredTime?: string;
  userId?: string;
  status: VisitRequestStatus;
  createdAt: number;
  isSample?: boolean;
}

export interface BuyerProfile {
  userId: string;
  maxBudgetBillion: number;
  preferredNeighborhood: Neighborhood | 'all';
  preferredType: PropertyType | 'all';
  minAreaSqm: number;
  minBedrooms: number;
  desiredFeatures: string[];
  updatedAt: number;
}
