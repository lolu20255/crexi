import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from './auth-store';
import { FavoritesStore } from './favorites-store';

const IDS_URL = '/api/favorites/ids';

describe('FavoritesStore', () => {
  const signedIn = signal(true);
  let store: FavoritesStore;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    signedIn.set(true);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AuthStore, useValue: { isSignedIn: signedIn } }],
    });
    store = TestBed.inject(FavoritesStore);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  describe('signed in', () => {
    beforeEach(() => {
      TestBed.tick(); // Runs the sign-in effect that requests the ids.
      httpTesting.expectOne(IDS_URL).flush([1, 2]);
    });

    it('loads the saved ids on creation', () => {
      expect(store.count()).toBe(2);
      expect(store.isFavorite(1)).toBe(true);
      expect(store.isFavorite(3)).toBe(false);
    });

    it('saves optimistically before the server answers', async () => {
      const toggled = store.toggle(3);

      expect(store.isFavorite(3)).toBe(true);
      const request = httpTesting.expectOne('/api/favorites/3');
      expect(request.request.method).toBe('PUT');
      request.flush(null);
      await toggled;

      expect(store.count()).toBe(3);
    });

    it('removes with DELETE when the listing is already saved', async () => {
      const toggled = store.toggle(1);

      expect(store.isFavorite(1)).toBe(false);
      const request = httpTesting.expectOne('/api/favorites/1');
      expect(request.request.method).toBe('DELETE');
      request.flush(null);
      await toggled;

      expect(store.count()).toBe(1);
    });

    it('rolls back when the server rejects the change', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined); // The store logs the failure on purpose.
      const toggled = store.toggle(3);

      httpTesting.expectOne('/api/favorites/3').flush('boom', { status: 500, statusText: 'Server Error' });
      await toggled;

      expect(store.isFavorite(3)).toBe(false);
      expect(store.count()).toBe(2);
    });

    it('forgets the ids on logout', () => {
      signedIn.set(false);
      TestBed.tick();

      expect(store.count()).toBe(0);
      httpTesting.expectNone(IDS_URL);
    });
  });

  describe('signed out', () => {
    it('does not request ids until the user signs in', async () => {
      signedIn.set(false);
      TestBed.tick();
      httpTesting.expectNone(IDS_URL);

      signedIn.set(true);
      TestBed.tick();
      httpTesting.expectOne(IDS_URL).flush([5]);

      await vi.waitFor(() => expect(store.isFavorite(5)).toBe(true));
    });
  });
});
