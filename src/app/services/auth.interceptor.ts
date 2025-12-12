import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const isAuthEndpoint = /\/auth\/(login|register|logout|refresh-token|me)/.test(req.url);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        // Step 1: Try to refresh the access token 
        return authService.refreshToken().pipe(
          // Step 2: If refresh succeeds, retry the original request
          switchMap(() => next(req)),
          // Step 3: If refresh fails, logout user and throw error
          catchError(() => {
            authService.logout().subscribe();
            return throwError(() => error);
          })
        );
      }

      return throwError(() => error);
    })
  );
};

