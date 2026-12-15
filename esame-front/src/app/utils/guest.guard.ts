import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
    const authSrv = inject(AuthService);
    const router = inject(Router);

    if (authSrv.isAuthenticated()) {
        return router.createUrlTree(['/dashboard']);
    }

    if (!authSrv.hasToken()) {
        return true;
    }

    return authSrv.fetchUser().pipe(
        map(user => user ? router.createUrlTree(['/dashboard']) : true)
    );
};
