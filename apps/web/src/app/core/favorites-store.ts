import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthStore } from './auth-store';

const FAVORITES_URL = '/api/favorites';

/** Holds the signed-in user's favorite listing ids; toggles are optimistic and roll back on error. */
@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthStore);
  private readonly ids = signal<ReadonlySet<number>>(new Set());

  readonly count = computed(() => this.ids().size);

  constructor() {
    effect(() => {
      if (!this.auth.isSignedIn()) {
        this.ids.set(new Set());
        return;
      }
      untracked(() => this.load()); // The request reads the token; only sign-in changes should rerun this.
    });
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
      if (this.auth.isSignedIn()) this.ids.set(new Set(ids)); // Drop a late answer that lands after logout.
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
