import { Pipe, PipeTransform } from '@angular/core';
import { Listing, PROPERTY_TYPE_LABELS, PropertyType } from '../core/models/listing';

const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const USD_COMPACT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 2,
});
const NUMBER = new Intl.NumberFormat('en-US');

export function formatUsd(value: number | null, compact = false): string {
  if (value === null) return '';
  return (compact ? USD_COMPACT : USD).format(value);
}

/** Headline price: sale price, lease rate, or "Unpriced" when neither is set. */
export function formatListingPrice(listing: Listing, compact = false): string {
  if (listing.listingType === 'lease' && listing.leaseRateSqftYear !== null) {
    return `$${listing.leaseRateSqftYear.toFixed(2)} /SF/yr`;
  }
  return listing.price === null ? 'Unpriced' : formatUsd(listing.price, compact);
}

@Pipe({ name: 'listingPrice' })
export class ListingPricePipe implements PipeTransform {
  transform(listing: Listing, compact = false): string {
    return formatListingPrice(listing, compact);
  }
}

@Pipe({ name: 'usd' })
export class UsdPipe implements PipeTransform {
  transform(value: number | null, compact = false): string {
    return value === null ? '-' : formatUsd(value, compact);
  }
}

@Pipe({ name: 'sqft' })
export class SqftPipe implements PipeTransform {
  transform(value: number | null): string {
    return value === null ? '-' : `${NUMBER.format(value)} SF`;
  }
}

@Pipe({ name: 'propertyType' })
export class PropertyTypePipe implements PipeTransform {
  transform(value: PropertyType): string {
    return PROPERTY_TYPE_LABELS[value];
  }
}
