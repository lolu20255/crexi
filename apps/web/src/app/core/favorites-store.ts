import { HttpClient, HttpContext } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthStore } from './auth-store';
import { SKIP_LOGIN_REDIRECT } from './auth.interceptor';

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
      const token = this.auth.token(); // Keyed on the token, so switching users reloads even without a signed-out moment.
      this.ids.set(new Set());
      if (token) untracked(() => this.load());
    });
  }

  isFavorite(listingId: number): boolean {
    return this.ids().has(listingId);
  }

  async toggle(listingId: number): Promise<void> {
    const token = this.auth.token();
    const wasFavorite = this.isFavorite(listingId);
    this.setFavorite(listingId, !wasFavorite);
    try {
      const request = wasFavorite
        ? this.http.delete<void>(`${FAVORITES_URL}/${listingId}`)
        : this.http.put<void>(`${FAVORITES_URL}/${listingId}`, null);
      await firstValueFrom(request);
    } catch (error) {
      if (this.auth.token() === token) this.setFavorite(listingId, wasFavorite); // Never roll back into another session.
      console.error('Could not update favorite', error);
    }
  }

  private async load(): Promise<void> {
    const token = this.auth.token();
    const context = new HttpContext().set(SKIP_LOGIN_REDIRECT, true); // A stale session on a public page just signs out.
    try {
      const ids = await firstValueFrom(this.http.get<number[]>(`${FAVORITES_URL}/ids`, { context }));
      if (this.auth.token() === token) this.ids.set(new Set(ids)); // Drop an answer meant for a session that has ended or changed.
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
