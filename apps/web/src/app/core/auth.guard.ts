import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore, loginUrlTree } from './auth-store';

/** Sends signed-out visitors to the login page, remembering where they were headed. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthStore).hasLiveSession()) return true;
  return loginUrlTree(inject(Router), state.url);
};
