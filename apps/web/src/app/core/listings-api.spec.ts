import { toSearchParams } from './listings-api';
import { ListingFilters } from './models/listing';

const EMPTY_FILTERS: ListingFilters = {
  q: '',
  propertyTypes: [],
  listingType: '',
  state: '',
  minPrice: null,
  maxPrice: null,
  minSize: null,
  maxSize: null,
  sort: 'newest',
};

describe('toSearchParams', () => {
  it('sends only sort and paging when no filter is set', () => {
    const params = toSearchParams(EMPTY_FILTERS, 1, 12);

    expect(params.toString()).toBe('sort=newest&page=1&pageSize=12');
  });

  it('trims the keyword, joins property types and keeps zero values', () => {
    const filters: ListingFilters = { ...EMPTY_FILTERS, q: '  Boca  ', propertyTypes: ['retail', 'office'], minPrice: 0 };

    const params = toSearchParams(filters, 2, 12);

    expect(params.get('q')).toBe('Boca');
    expect(params.get('propertyTypes')).toBe('retail,office');
    expect(params.get('minPrice')).toBe('0');
    expect(params.has('maxPrice')).toBe(false);
  });
});
