import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
    Assegnazione,
    AssegnazioneFilters,
    Corso,
    StatisticaAcademy,
    User
} from '../entities';

const toParams = (obj: Record<string, string | boolean | undefined>) => {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined && value !== '' && value !== null) {
            params = params.set(key, String(value));
        }
    }
    return params;
};

@Injectable({
    providedIn: 'root',
})
export class ApiService {
    protected http = inject(HttpClient);

    // utenti
    dipendenti() {
        return this.http.get<User[]>('/api/user', { params: { role: 'dipendente' } });
    }

    // corsi (solo referente)
    corsi(filters: { categoria?: string; attivo?: string } = {}) {
        return this.http.get<Corso[]>('/api/corso', { params: toParams(filters) });
    }

    categorie() {
        return this.http.get<string[]>('/api/corso/categorie');
    }

    creaCorso(corso: Partial<Corso>) {
        return this.http.post<Corso>('/api/corso', corso);
    }

    modificaCorso(id: string, corso: Partial<Corso>) {
        return this.http.put<Corso>(`/api/corso/${id}`, corso);
    }

    disattivaCorso(id: string) {
        return this.http.put<Corso>(`/api/corso/${id}/disattiva`, {});
    }

    eliminaCorso(id: string) {
        return this.http.delete<void>(`/api/corso/${id}`);
    }

    // assegnazioni
    assegnazioni(filters: AssegnazioneFilters = {}) {
        return this.http.get<Assegnazione[]>('/api/assegnazione', {
            params: toParams({ ...filters }),
        });
    }

    assegnazione(id: string) {
        return this.http.get<Assegnazione>(`/api/assegnazione/${id}`);
    }

    creaAssegnazione(body: { corsoId: string; dipendenteId: string; dataScadenza: string }) {
        return this.http.post<Assegnazione>('/api/assegnazione', body);
    }

    modificaAssegnazione(id: string, body: { dataScadenza?: string; stato?: string }) {
        return this.http.put<Assegnazione>(`/api/assegnazione/${id}`, body);
    }

    completaAssegnazione(id: string) {
        return this.http.put<Assegnazione>(`/api/assegnazione/${id}/completa`, {});
    }

    annullaAssegnazione(id: string) {
        return this.http.put<Assegnazione>(`/api/assegnazione/${id}/annulla`, {});
    }

    eliminaAssegnazione(id: string) {
        return this.http.delete<void>(`/api/assegnazione/${id}`);
    }

    // statistiche (solo referente)
    statistiche(filters: { mese?: string; categoria?: string; dipendenteId?: string }) {
        return this.http.get<StatisticaAcademy[]>('/api/statistiche/academy', {
            params: toParams(filters),
        });
    }
}
