export type PropertyType = 'apartment' | 'house' | 'land' | 'commercial';

export type Neighborhood =
  | 'Downtown'
  | 'Maplewood Heights'
  | 'Waterfront District'
  | 'Old Town Core'
  | 'West Valley';

export type BudgetRange =
  | 'any'
  | 'under-500k'
  | '500k-1m'
  | '1m-1.5m'
  | '1.5m-plus';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type ArchitecturalPlateType =
  | 'residence-elevation'
  | 'topographic-parcel'
  | 'commercial-floorplan';

export interface PropertyListing {
  id: string;
  referenceCode: string;
  title: string;
  type: PropertyType;
  neighborhood: Neighborhood;
  address: string;
  price: number;
  listedDate: string;
  areaLabel: string;
  areaSqFt: number;
  bedrooms?: number;
  bathrooms?: number;
  lotSize?: string;
  zoning: string;
  yearBuilt?: number;
  parkingOrFrontage: string;
  estimatedMonthlyTax: number;
  summary: string;
  description: string;
  highlights: string[];
  imageUrl?: string;
  imageAlt: string;
  plateType?: ArchitecturalPlateType;
  agent: {
    name: string;
    role: string;
    phone: string;
    email: string;
  };
}

export interface NeighborhoodInfo {
  name: Neighborhood;
  tagline: string;
  medianPriceLabel: string;
  highlights: string;
}
