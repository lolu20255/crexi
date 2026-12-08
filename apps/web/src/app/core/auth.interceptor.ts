import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore, LOGIN_URL, loginUrlTree } from './auth-store';

/** Sends the bearer token and ends the session when the API rejects it. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  const token = auth.token();
  const authorized = token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (isRejectedSession(error, request)) expireSession(auth, router);
      return throwError(() => error);
    }),
  );
};

/** A 401 from login means wrong credentials, which the login form reports itself. */
function isRejectedSession(error: unknown, request: HttpRequest<unknown>): boolean {
  if (!(error instanceof HttpErrorResponse) || error.status !== 401) return false;
  return !(request.method === 'POST' && request.url === LOGIN_URL);
}

function expireSession(auth: AuthStore, router: Router): void {
  auth.logout();
  if (router.url.startsWith('/login')) return;
  router.navigateByUrl(loginUrlTree(router, router.url));
}
