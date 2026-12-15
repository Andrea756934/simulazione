import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { JwtService } from '../services/jwt.service';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authToken = inject(JwtService).getToken();

    const request = authToken
        ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${authToken}`) })
        : req;

    return next(request).pipe(
        catchError((err: HttpErrorResponse) => {
            if (err.status === 401 && !req.url.endsWith('/login')) {
                inject(AuthService).logout();
            }
            return throwError(() => err);
        })
    );
};
