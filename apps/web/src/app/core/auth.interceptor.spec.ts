import { HttpClient, HttpContext, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Location } from '@angular/common';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthStore, LOGIN_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './auth-store';
import { authInterceptor, SKIP_LOGIN_REDIRECT } from './auth.interceptor';

const IDS_URL = '/api/favorites/ids';
const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => httpTesting.verify());

  it('sends no Authorization header while signed out', () => {
    http.get(IDS_URL).subscribe();

    expect(httpTesting.expectOne(IDS_URL).request.headers.has('Authorization')).toBe(false);
  });

  describe('signed in', () => {
    let auth: AuthStore;

    beforeEach(() => {
      localStorage.setItem(TOKEN_STORAGE_KEY, 'token-123');
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ id: 1, name: 'Demo' }));
      auth = TestBed.inject(AuthStore);
    });

    it('adds the bearer token', () => {
      http.get(IDS_URL).subscribe();

      expect(httpTesting.expectOne(IDS_URL).request.headers.get('Authorization')).toBe('Bearer token-123');
    });

    it('ends the session and redirects to login on a 401', async () => {
      const response = firstValueFrom(http.get(IDS_URL));
      httpTesting.expectOne(IDS_URL).flush(null, UNAUTHORIZED);

      await expect(response).rejects.toBeInstanceOf(HttpErrorResponse);
      expect(auth.isSignedIn()).toBe(false);
      expect(String(navigate.mock.calls[0][0])).toBe('/login?returnUrl=%2F');
    });

    it('does not send the token to another origin', () => {
      http.get('https://maps.example.com/geocode').subscribe();

      expect(httpTesting.expectOne('https://maps.example.com/geocode').request.headers.has('Authorization')).toBe(false);
    });

    it('returns to the page in the address bar, even before the first navigation ends', async () => {
      vi.spyOn(TestBed.inject(Location), 'path').mockReturnValue('/listings/12');
      const response = firstValueFrom(http.get(IDS_URL));
      httpTesting.expectOne(IDS_URL).flush(null, UNAUTHORIZED);

      await expect(response).rejects.toBeInstanceOf(HttpErrorResponse);
      expect(String(navigate.mock.calls[0][0])).toBe('/login?returnUrl=%2Flistings%2F12');
    });

    it('signs out without leaving the page when a background request gets a 401', async () => {
      const context = new HttpContext().set(SKIP_LOGIN_REDIRECT, true);
      const response = firstValueFrom(http.get(IDS_URL, { context }));
      httpTesting.expectOne(IDS_URL).flush(null, UNAUTHORIZED);

      await expect(response).rejects.toBeInstanceOf(HttpErrorResponse);
      expect(auth.isSignedIn()).toBe(false);
      expect(navigate).not.toHaveBeenCalled();
    });

    it('lets a 401 from login reach the form without redirecting', async () => {
      const response = firstValueFrom(http.post(LOGIN_URL, { email: 'a@b.co', password: 'x' }));
      httpTesting.expectOne(LOGIN_URL).flush({ message: 'Invalid email or password' }, UNAUTHORIZED);

      await expect(response).rejects.toMatchObject({ status: 401 });
      expect(navigate).not.toHaveBeenCalled();
      expect(auth.isSignedIn()).toBe(true);
    });

    it('leaves other errors alone', async () => {
      const response = firstValueFrom(http.get(IDS_URL));
      httpTesting.expectOne(IDS_URL).flush(null, { status: 500, statusText: 'Server Error' });

      await expect(response).rejects.toMatchObject({ status: 500 });
      expect(auth.isSignedIn()).toBe(true);
      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
