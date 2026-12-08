import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const FAVORITES_URL = '/api/favorites';

/** Holds the demo user's favorite listing ids; toggles are optimistic and roll back on error. */
@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly http = inject(HttpClient);
  private readonly ids = signal<ReadonlySet<number>>(new Set());

  readonly count = computed(() => this.ids().size);

  constructor() {
    this.load();
  }

  isFavorite(listingId: number): boolean {
    return this.ids().has(listingId);
  }

  async toggle(listingId: number): Promise<void> {
    const wasFavorite = this.isFavorite(listingId);
    this.setFavorite(listingId, !wasFavorite);
    try {
      const request = wasFavorite
        ? this.http.delete<void>(`${FAVORITES_URL}/${listingId}`)
        : this.http.put<void>(`${FAVORITES_URL}/${listingId}`, null);
      await firstValueFrom(request);
    } catch (error) {
      this.setFavorite(listingId, wasFavorite);
      console.error('Could not update favorite', error);
    }
  }

  private async load(): Promise<void> {
    try {
      const ids = await firstValueFrom(this.http.get<number[]>(`${FAVORITES_URL}/ids`));
      this.ids.set(new Set(ids));
    } catch (error) {
      console.error('Could not load favorites', error);
    }
  }

  private setFavorite(listingId: number, favorite: boolean): void {
    this.ids.update((current) => {
      const next = new Set(current);
      if (favorite) next.add(listingId);
      else next.delete(listingId);
      return next;
    });
  }
}
