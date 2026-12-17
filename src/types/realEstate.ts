export type PropertyType = 'apartment' | 'house' | 'land' | 'commercial';

export type Neighborhood =
  | 'فرشته و الهیه'
  | 'شهرک غرب'
  | 'سعادت‌آباد'
  | 'نیاوران'
  | 'پردیس و لواسان';

export type BudgetRange =
  | 'any'
  | 'under-15b'
  | '15b-30b'
  | '30b-50b'
  | '50b-plus';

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
  basePricePerSqm: number;
  highlights: string;
}
