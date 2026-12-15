import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { JwtService } from './jwt.service';
import { Role, User } from '../entities';

export type { User } from '../entities';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    protected http = inject(HttpClient);
    protected jwtSrv = inject(JwtService);

    protected _currentUser = signal<User | null>(null);
    currentUser = this._currentUser.asReadonly();

    isAuthenticated = computed(() => {
        return !!this.currentUser();
    });

    isReferente = computed(() => {
        return this.currentUser()?.role === 'referente';
    });

    hasToken() {
        return this.jwtSrv.hasToken();
    }

    fetchUser() {
        return this.http.get<User>('/api/user/me')
            .pipe(
                catchError(() => {
                    this.jwtSrv.removeToken();
                    return of(null);
                }),
                tap(user => this._currentUser.set(user))
            );
    }

    login(username: string, password: string) {
        return this.http.post<{ user: User, token: string }>(
            '/api/login',
            { username, password }
        ).pipe(
            tap(res => {
                this.jwtSrv.setToken(res.token);
            }),
            map(res => res.user),
            tap(user => this._currentUser.set(user))
        );
    }

    register(
        firstName: string,
        lastName: string,
        role: Role,
        picture: string,
        username: string,
        password: string
    ) {
        return this.http.post<User>('/api/register', {
            firstName,
            lastName,
            role,
            picture,
            username,
            password,
        }).pipe(
            tap(user => this._currentUser.set(user))
        );
    }

    logout() {
        this.jwtSrv.removeToken();
        this._currentUser.set(null);
    }
}
