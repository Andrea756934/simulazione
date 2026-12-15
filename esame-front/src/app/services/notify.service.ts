import { Injectable, signal } from '@angular/core';

export type Toast = {
    id: number;
    type: 'ok' | 'error';
    text: string;
};

@Injectable({
    providedIn: 'root',
})
export class NotifyService {
    protected _toasts = signal<Toast[]>([]);
    readonly toasts = this._toasts.asReadonly();

    private nextId = 1;

    ok(text: string) {
        this.push('ok', text);
    }

    error(text: string) {
        this.push('error', text);
    }

    dismiss(id: number) {
        this._toasts.update((list) => list.filter((toast) => toast.id !== id));
    }

    private push(type: Toast['type'], text: string) {
        const id = this.nextId++;
        this._toasts.update((list) => [...list, { id, type, text }]);
        setTimeout(() => this.dismiss(id), type === 'error' ? 6000 : 3500);
    }
}
