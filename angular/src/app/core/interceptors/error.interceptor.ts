import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth   = inject(AuthService);
  const toast  = inject(ToastService);

  return next(req).pipe(
    catchError(err => {
      const msg = err.error?.error || err.error?.message || 'Something went wrong';
      if (err.status === 401) {
        auth.logout();
        toast.error('Session expired. Please login again.');
      } else if (err.status === 403) {
        toast.error('Access denied.');
      } else if (err.status === 404) {
        toast.error(msg);
      } else if (err.status >= 500) {
        toast.error('Server error. Please try again later.');
      } else {
        toast.error(msg);
      }
      return throwError(() => err);
    })
  );
};
