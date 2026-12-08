import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { isTokenExpired } from './jwt';
import { LoginRequest, LoginResponse, User } from './models/user';

export const LOGIN_URL = '/api/auth/login';
export const ME_URL = '/api/me';
export const TOKEN_STORAGE_KEY = 'plotline.token';
export const USER_STORAGE_KEY = 'plotline.user';

interface Session {
  token: string;
  user: User;
}

/** Builds /login?returnUrl=... so the login page can send the visitor back afterwards. */
export function loginUrlTree(router: Router, returnUrl: string): UrlTree {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

/** Holds the signed-in user and bearer token, persisted in localStorage so a reload stays signed in. */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly http = inject(HttpClient);
  private readonly session = signal<Session | null>(readStoredSession());

  readonly token = computed(() => this.session()?.token ?? null);
  readonly user = computed(() => this.session()?.user ?? null);
  readonly isSignedIn = computed(() => this.session() !== null);

  async login(email: string, password: string): Promise<User> {
    const body: LoginRequest = { email, password };
    const response = await firstValueFrom(this.http.post<LoginResponse>(LOGIN_URL, body));
    this.saveSession({ token: response.accessToken, user: response.user });
    return response.user;
  }

  /** True while a session exists and its token has not expired; an expired session is ended here. */
  hasLiveSession(): boolean {
    const token = this.token();
    if (!token) return false;
    if (!isTokenExpired(token)) return true;
    this.logout();
    return false;
  }

  logout(): void {
    clearStoredSession();
    this.session.set(null);
  }

  setUser(user: User): void {
    const token = this.token();
    if (!token) return;
    this.saveSession({ token, user });
  }

  private saveSession(session: Session): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
    this.session.set(session);
  }
}

function readStoredSession(): Session | null {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);
  if (!token || !storedUser) return null;
  if (isTokenExpired(token)) {
    clearStoredSession(); // An expired session would only fail its first request and bounce the visitor to login.
    return null;
  }
  try {
    return { token, user: JSON.parse(storedUser) as User };
  } catch (error) {
    console.error('Discarding unreadable stored session', error);
    clearStoredSession();
    return null;
  }
}

function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}
