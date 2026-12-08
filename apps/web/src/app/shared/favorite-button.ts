import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore, loginUrlTree } from '../core/auth-store';
import { FavoritesStore } from '../core/favorites-store';

@Component({
  selector: 'app-favorite-button',
  template: `
    <button
      type="button"
      (click)="onClick($event)"
      [attr.aria-pressed]="favorites.isFavorite(listingId())"
      [attr.aria-label]="favorites.isFavorite(listingId()) ? 'Remove from saved' : 'Save listing'"
      class="grid size-9 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-slate-200 transition hover:scale-105"
    >
      <svg viewBox="0 0 24 24" class="size-5" [class]="favorites.isFavorite(listingId()) ? 'fill-rose-500 stroke-rose-500' : 'fill-none stroke-slate-600'" stroke-width="2">
        <path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.8 5c2 0 3.4 1.1 4.2 2.3h2C13.8 6.1 15.2 5 17.2 5c3.5 0 5.6 3.4 4.3 6.7C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  `,
})
export class FavoriteButton {
  readonly listingId = input.required<number>();
  protected readonly favorites = inject(FavoritesStore);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  protected onClick(event: MouseEvent): void {
    event.preventDefault(); // The button sits inside a card link.
    event.stopPropagation();
    if (!this.auth.isSignedIn()) {
      this.router.navigateByUrl(loginUrlTree(this.router, this.router.url));
      return;
    }
    this.favorites.toggle(this.listingId());
  }
}
