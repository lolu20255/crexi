import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FavoritesStore } from '../core/favorites-store';
import { FavoriteButton } from './favorite-button';

describe('FavoriteButton', () => {
  const savedIds = signal(new Set<number>());
  const storeStub = {
    isFavorite: (id: number) => savedIds().has(id),
    toggle: vi.fn((id: number) => savedIds.update((ids) => new Set(ids).add(id))),
  };

  beforeEach(() => {
    savedIds.set(new Set());
    storeStub.toggle.mockClear();
    TestBed.configureTestingModule({ providers: [{ provide: FavoritesStore, useValue: storeStub }] });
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
});
