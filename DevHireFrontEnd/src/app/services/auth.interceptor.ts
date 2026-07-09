import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, switchMap, take, of } from 'rxjs';
import { AuthService } from '@auth0/auth0-angular';

/** Global handler for unauthorized responses. Cleans up local state and redirects to login. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        // Only redirect if NOT logged in via Auth0
        return auth.isAuthenticated$.pipe(
          take(1),
          switchMap(isAuth0 => {
            if (!isAuth0) {
              localStorage.removeItem('token');
              localStorage.removeItem('role');
              localStorage.removeItem('username');
              router.navigate(['/login']);
            }
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
