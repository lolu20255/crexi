import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore, LOGIN_URL, loginUrlTree } from './auth-store';

const API_PREFIX = '/api/';

/** Set on background requests (like the favorites load) whose 401 should end the session without leaving the page. */
export const SKIP_LOGIN_REDIRECT = new HttpContextToken<boolean>(() => false);

/** Sends the bearer token to our API only, and ends the session when the API rejects it. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  const location = inject(Location);
  const token = auth.token();
  const authorized = token && isApiRequest(request) ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (isRejectedSession(error, request)) expireSession(request, auth, router, location);
      return throwError(() => error);
    }),
  );
};

function isApiRequest(request: HttpRequest<unknown>): boolean {
  return request.url.startsWith(API_PREFIX);
}

/** A 401 from login means wrong credentials, which the login form reports itself. */
function isRejectedSession(error: unknown, request: HttpRequest<unknown>): boolean {
  if (!(error instanceof HttpErrorResponse) || error.status !== 401) return false;
  if (!isApiRequest(request)) return false;
  return !(request.method === 'POST' && request.url === LOGIN_URL);
}

function expireSession(request: HttpRequest<unknown>, auth: AuthStore, router: Router, location: Location): void {
  auth.logout();
  if (request.context.get(SKIP_LOGIN_REDIRECT)) return;
  const currentUrl = location.path() || '/'; // The address bar, which is right even before the first navigation ends.
  if (currentUrl.startsWith('/login')) return;
  router.navigateByUrl(loginUrlTree(router, currentUrl));
}
