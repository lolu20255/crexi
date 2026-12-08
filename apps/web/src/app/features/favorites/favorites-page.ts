import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesStore } from '../../core/favorites-store';
import { Listing } from '../../core/models/listing';
import { ListingCard } from '../../shared/listing-card';

@Component({
  selector: 'app-favorites-page',
  imports: [ListingCard, RouterLink],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-6">
      <h1 class="text-2xl font-bold">Saved properties</h1>
      @if (saved.error()) {
        <p class="mt-6 rounded-lg bg-rose-50 p-4 text-rose-700">Could not load saved properties.</p>
      }
      <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        @for (listing of visible(); track listing.id) {
          <app-listing-card [listing]="listing" />
        } @empty {
          @if (!saved.isLoading()) {
            <p class="col-span-full py-16 text-center text-slate-500">
              Nothing saved yet. <a routerLink="/" class="font-medium text-brand-600 hover:underline">Browse properties</a>
            </p>
          }
        }
      </div>
    </section>
  `,
})
export class FavoritesPage {
  private readonly favorites = inject(FavoritesStore);
  protected readonly saved = httpResource<Listing[]>(() => '/api/favorites');
  protected readonly visible = computed(() =>
    (this.saved.hasValue() ? this.saved.value() : []).filter((listing) => this.favorites.isFavorite(listing.id)),
  ); // Un-saving a card hides it right away without refetching.
}
