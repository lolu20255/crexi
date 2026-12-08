export const PROPERTY_TYPES = [
  'retail',
  'office',
  'industrial',
  'multifamily',
  'land',
  'hospitality',
  'mixed_use',
] as const;
export const LISTING_TYPES = ['sale', 'lease'] as const;
export const LISTING_STATUSES = ['active', 'under_contract', 'sold'] as const;
export const LISTING_SORTS = ['newest', 'price_asc', 'price_desc', 'cap_rate_desc', 'size_desc'] as const;
export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  retail: 'Retail',
  office: 'Office',
  industrial: 'Industrial',
  multifamily: 'Multifamily',
  land: 'Land',
  hospitality: 'Hospitality',
  mixed_use: 'Mixed Use',
};
export const SORT_LABELS: Record<ListingSort, string> = {
  newest: 'Newest',
  price_asc: 'Price: low to high',
  price_desc: 'Price: high to low',
  cap_rate_desc: 'Cap rate: high to low',
  size_desc: 'Size: largest first',
};

export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type ListingType = (typeof LISTING_TYPES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type ListingSort = (typeof LISTING_SORTS)[number];

export interface Listing {
  id: number;
  title: string;
  propertyType: PropertyType;
  listingType: ListingType;
  status: ListingStatus;
  price: number | null;
  leaseRateSqftYear: number | null;
  capRate: number | null;
  noi: number | null;
  buildingSizeSqft: number | null;
  lotSizeAcres: number | null;
  yearBuilt: number | null;
  address: string;
  city: string;
  state: string;
  zip: string;
  description: string;
  imageUrls: string[];
  brokerName: string;
  brokerCompany: string;
  brokerPhone: string;
  brokerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export type ListingInput = Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>;

export interface ListingPage {
  items: Listing[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ListingFilters {
  q: string;
  propertyTypes: PropertyType[];
  listingType: ListingType | '';
  state: string;
  minPrice: number | null;
  maxPrice: number | null;
  minSize: number | null;
  maxSize: number | null;
  sort: ListingSort;
}
