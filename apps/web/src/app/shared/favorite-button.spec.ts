import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthStore } from '../core/auth-store';
import { FavoritesStore } from '../core/favorites-store';
import { FavoriteButton } from './favorite-button';

describe('FavoriteButton', () => {
  const savedIds = signal(new Set<number>());
  const signedIn = signal(true);
  const storeStub = {
    isFavorite: (id: number) => savedIds().has(id),
    toggle: vi.fn((id: number) => savedIds.update((ids) => new Set(ids).add(id))),
  };

  beforeEach(() => {
    savedIds.set(new Set());
    signedIn.set(true);
    storeStub.toggle.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: FavoritesStore, useValue: storeStub },
        { provide: AuthStore, useValue: { isSignedIn: signedIn } },
      ],
    });
  });

  it('toggles the listing and reflects the saved state', async () => {
    const fixture = TestBed.createComponent(FavoriteButton);
    fixture.componentRef.setInput('listingId', 7);
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    await fixture.whenStable();

    expect(storeStub.toggle).toHaveBeenCalledWith(7);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Remove from saved');
  });

  it('does not let the click reach the surrounding card link', async () => {
    const fixture = TestBed.createComponent(FavoriteButton);
    fixture.componentRef.setInput('listingId', 7);
    await fixture.whenStable();
    const parentClick = vi.fn();
    fixture.nativeElement.addEventListener('click', parentClick);

    fixture.nativeElement.querySelector('button').click();

    expect(parentClick).not.toHaveBeenCalled();
  });

  it('sends signed-out visitors to the login page instead of saving', async () => {
    signedIn.set(false);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(FavoriteButton);
    fixture.componentRef.setInput('listingId', 7);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();

    expect(storeStub.toggle).not.toHaveBeenCalled();
    expect(String(navigate.mock.calls[0][0])).toBe('/login?returnUrl=%2F');
  });
});
