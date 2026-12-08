import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from './auth-store';
import { FavoritesStore } from './favorites-store';

const IDS_URL = '/api/favorites/ids';

describe('FavoritesStore', () => {
  const token = signal<string | null>('token-a');
  let store: FavoritesStore;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    token.set('token-a');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AuthStore, useValue: { token } }],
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
      token.set(null);
      TestBed.tick();

      expect(store.count()).toBe(0);
      httpTesting.expectNone(IDS_URL);
    });
  });

  describe('switching users', () => {
    it("drops the previous user's late ids and loads the new user's", async () => {
      TestBed.tick();
      const previousLoad = httpTesting.expectOne(IDS_URL);

      token.set('token-b');
      TestBed.tick();
      const nextLoad = httpTesting.expectOne(IDS_URL);
      nextLoad.flush([9]);
      await vi.waitFor(() => expect(store.isFavorite(9)).toBe(true));
      previousLoad.flush([1, 2]);
      await Promise.resolve();

      expect(store.isFavorite(1)).toBe(false);
      expect(store.count()).toBe(1);
    });

    it("does not roll a failed toggle back into the next user's set", async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined); // The store logs the failure on purpose.
      TestBed.tick();
      httpTesting.expectOne(IDS_URL).flush([]);
      const toggled = store.toggle(3);

      token.set('token-b');
      TestBed.tick();
      httpTesting.expectOne(IDS_URL).flush([3]);
      await vi.waitFor(() => expect(store.isFavorite(3)).toBe(true));
      httpTesting.expectOne('/api/favorites/3').flush('boom', { status: 500, statusText: 'Server Error' });
      await toggled;

      expect(store.isFavorite(3)).toBe(true);
    });
  });

  describe('signed out', () => {
    it('does not request ids until the user signs in', async () => {
      token.set(null);
      TestBed.tick();
      httpTesting.expectNone(IDS_URL);

      token.set('token-a');
      TestBed.tick();
      httpTesting.expectOne(IDS_URL).flush([5]);

      await vi.waitFor(() => expect(store.isFavorite(5)).toBe(true));
    });
  });
});
