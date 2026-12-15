import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '../entities';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    protected http = inject(HttpClient);

    me() {
        return this.http.get<User>('/api/user/me');
    }
}
