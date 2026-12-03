import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('lp_token');
  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error) => {
      if (error.status === 401 && token) {
        localStorage.removeItem('lp_token');
        localStorage.removeItem('lp_usuario');
        inject(Router).navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
