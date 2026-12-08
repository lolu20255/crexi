import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FavoritesStore } from './favorites-store';

const IDS_URL = '/api/favorites/ids';

describe('FavoritesStore', () => {
  let store: FavoritesStore;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(FavoritesStore);
    httpTesting = TestBed.inject(HttpTestingController);
    httpTesting.expectOne(IDS_URL).flush([1, 2]);
  });

  afterEach(() => httpTesting.verify());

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
});
