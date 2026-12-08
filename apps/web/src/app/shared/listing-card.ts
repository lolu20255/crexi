import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Listing } from '../core/models/listing';
import { FavoriteButton } from './favorite-button';
import { ListingPricePipe, PropertyTypePipe, SqftPipe } from './format';

@Component({
  selector: 'app-listing-card',
  imports: [RouterLink, FavoriteButton, ListingPricePipe, PropertyTypePipe, SqftPipe],
  template: `
    @let item = listing();
    <a [routerLink]="['/listings', item.id]" class="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <div class="relative aspect-[4/3] overflow-hidden bg-slate-100">
        @if (item.imageUrls[0]; as cover) {
          <img [src]="cover" [alt]="item.title" loading="lazy" class="size-full object-cover transition duration-300 group-hover:scale-105" />
        }
        <span class="absolute left-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
          For {{ item.listingType }}
        </span>
        @if (item.status === 'under_contract') {
          <span class="absolute bottom-3 left-3 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">Under contract</span>
        }
        <div class="absolute right-3 top-3"><app-favorite-button [listingId]="item.id" /></div>
      </div>
      <div class="space-y-1 p-4">
        <p class="text-lg font-bold">{{ item | listingPrice: true }}</p>
        <h3 class="line-clamp-1 font-medium text-slate-800">{{ item.title }}</h3>
        <p class="text-sm text-slate-500">{{ item.address }}, {{ item.city }}, {{ item.state }}</p>
        <div class="flex flex-wrap gap-x-3 pt-1 text-xs text-slate-600">
          <span>{{ item.propertyType | propertyType }}</span>
          @if (item.buildingSizeSqft) { <span>{{ item.buildingSizeSqft | sqft }}</span> }
          @if (item.capRate) { <span>{{ item.capRate }}% cap</span> }
        </div>
      </div>
    </a>
  `,
})
export class ListingCard {
  readonly listing = input.required<Listing>();
}
