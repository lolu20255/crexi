import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthStore } from './auth-store';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const signedIn = signal(false);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthStore, useValue: { hasLiveSession: () => signedIn() } }] });
  });

  function runGuard(url: string) {
    const state = { url } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, state));
  }

  it('redirects signed-out visitors to login with the requested url', () => {
    signedIn.set(false);

    const result = runGuard('/saved');

    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/login?returnUrl=%2Fsaved');
  });

  it('lets signed-in users through', () => {
    signedIn.set(true);

    expect(runGuard('/profile')).toBe(true);
  });
});
