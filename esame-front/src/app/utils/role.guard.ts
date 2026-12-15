import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Role, User } from '../entities';

export const roleGuard = (role: Role): CanActivateFn => (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const authSrv = inject(AuthService);
    const router = inject(Router);

    const checkRole = (user: User | null) => {
        if (!user) {
            return router.createUrlTree(['/login'], { queryParams: { dest: state.url } });
        }
        return user.role === role ? true : router.createUrlTree(['/dashboard']);
    };

    if (authSrv.isAuthenticated()) {
        return checkRole(authSrv.currentUser());
    }

    return authSrv.fetchUser().pipe(map(checkRole));
};
