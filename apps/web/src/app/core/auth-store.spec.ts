import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthStore, LOGIN_URL, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './auth-store';
import { User } from './models/user';

const DEMO_USER: User = {
  id: 1,
  email: 'demo@example.com',
  name: 'Demo Broker',
  phone: null,
  company: 'Plotline Realty',
  createdAt: '2026-01-01T00:00:00Z',
};

describe('AuthStore', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('drops a stored session whose token has expired', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, jwtExpiringIn(-60));
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));

    const store = TestBed.inject(AuthStore);

    expect(store.isSignedIn()).toBe(false);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('hasLiveSession ends a session once its token expires', () => {
    vi.useFakeTimers();
    localStorage.setItem(TOKEN_STORAGE_KEY, jwtExpiringIn(60));
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));
    const store = TestBed.inject(AuthStore);
    expect(store.hasLiveSession()).toBe(true);

    vi.advanceTimersByTime(61_000);

    expect(store.hasLiveSession()).toBe(false);
    expect(store.isSignedIn()).toBe(false);
    vi.useRealTimers();
  });

  it('starts signed out when nothing is stored', () => {
    const store = TestBed.inject(AuthStore);

    expect(store.isSignedIn()).toBe(false);
    expect(store.user()).toBeNull();
  });

  it('logs in, keeps the token and user, and persists both', async () => {
    const store = TestBed.inject(AuthStore);

    const login = store.login('demo@example.com', 'demo1234');
    const request = httpTesting.expectOne(LOGIN_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'demo@example.com', password: 'demo1234' });
    request.flush({ accessToken: 'token-123', user: DEMO_USER });
    await login;

    expect(store.isSignedIn()).toBe(true);
    expect(store.token()).toBe('token-123');
    expect(store.user()).toEqual(DEMO_USER);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('token-123');
    expect(JSON.parse(localStorage.getItem(USER_STORAGE_KEY) ?? 'null')).toEqual(DEMO_USER);
  });

  it('restores the session from storage, as after a reload', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-123');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));

    const store = TestBed.inject(AuthStore);

    expect(store.isSignedIn()).toBe(true);
    expect(store.user()?.name).toBe('Demo Broker');
  });

  it('logout clears the session and storage', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-123');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));
    const store = TestBed.inject(AuthStore);

    store.logout();

    expect(store.isSignedIn()).toBe(false);
    expect(store.token()).toBeNull();
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(USER_STORAGE_KEY)).toBeNull();
  });

  it('setUser replaces the stored user and keeps the token', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-123');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));
    const store = TestBed.inject(AuthStore);

    store.setUser({ ...DEMO_USER, name: 'Renamed' });

    expect(store.user()?.name).toBe('Renamed');
    expect(store.token()).toBe('token-123');
    expect(JSON.parse(localStorage.getItem(USER_STORAGE_KEY) ?? 'null').name).toBe('Renamed');
  });

  it('leaves a failed login signed out', async () => {
    const store = TestBed.inject(AuthStore);

    const login = store.login('demo@example.com', 'wrong');
    httpTesting.expectOne(LOGIN_URL).flush({ message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });

    await expect(login).rejects.toBeTruthy();
    expect(store.isSignedIn()).toBe(false);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });
});

function jwtExpiringIn(seconds: number): string {
  const payload = btoa(JSON.stringify({ sub: 1, exp: Math.floor(Date.now() / 1000) + seconds }));
  return `header.${payload}.signature`;
}
