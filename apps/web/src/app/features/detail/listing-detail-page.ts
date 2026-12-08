import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LISTINGS_URL, ListingsApi } from '../../core/listings-api';
import { Listing } from '../../core/models/listing';
import { FavoriteButton } from '../../shared/favorite-button';
import { ListingPricePipe, PropertyTypePipe, SqftPipe, UsdPipe } from '../../shared/format';

interface Fact {
  label: string;
  value: string;
}

@Component({
  selector: 'app-listing-detail-page',
  imports: [RouterLink, FavoriteButton, ListingPricePipe, PropertyTypePipe],
  templateUrl: './listing-detail-page.html',
})
export class ListingDetailPage {
  readonly id = input.required({ transform: numberAttribute }); // Bound from the :id route param.
  private readonly api = inject(ListingsApi);
  private readonly router = inject(Router);
  protected readonly listing = httpResource<Listing>(() => `${LISTINGS_URL}/${this.id()}`);
  protected readonly activePhoto = signal(0);
  protected readonly deleting = signal(false);
  protected readonly facts = computed(() => {
    const listing = this.listing.value();
    return listing ? buildFacts(listing) : [];
  });

  protected async delete(): Promise<void> {
    this.deleting.set(true);
    try {
      await firstValueFrom(this.api.remove(this.id()));
      await this.router.navigate(['/']);
    } catch (error) {
      console.error('Could not delete listing', error);
      this.deleting.set(false);
    }
  }
}

function buildFacts(listing: Listing): Fact[] {
  const usd = new UsdPipe();
  const sqft = new SqftPipe();
  const facts: (Fact | null)[] = [
    { label: 'Property type', value: new PropertyTypePipe().transform(listing.propertyType) },
    { label: 'Listing type', value: listing.listingType === 'sale' ? 'For sale' : 'For lease' },
    listing.capRate !== null ? { label: 'Cap rate', value: `${listing.capRate}%` } : null,
    listing.noi !== null ? { label: 'NOI', value: usd.transform(listing.noi) } : null,
    listing.buildingSizeSqft !== null ? { label: 'Building size', value: sqft.transform(listing.buildingSizeSqft) } : null,
    listing.lotSizeAcres !== null ? { label: 'Lot size', value: `${listing.lotSizeAcres} AC` } : null,
    listing.yearBuilt !== null ? { label: 'Year built', value: String(listing.yearBuilt) } : null,
    pricePerSqft(listing),
  ];
  return facts.filter((fact): fact is Fact => fact !== null);
}

function pricePerSqft(listing: Listing): Fact | null {
  if (!listing.price || !listing.buildingSizeSqft) return null;
  return { label: 'Price / SF', value: `$${(listing.price / listing.buildingSizeSqft).toFixed(2)}` };
}
