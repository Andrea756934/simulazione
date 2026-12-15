import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { Assegnazione, statoBadgeClass } from '../../entities';

@Component({
    selector: 'app-dettaglio',
    imports: [RouterLink],
    templateUrl: './dettaglio.component.html',
    styleUrl: './dettaglio.component.css',
})
export class DettaglioComponent implements OnInit {
    protected statoBadgeClass = statoBadgeClass;

    protected authSrv = inject(AuthService);
    protected apiSrv = inject(ApiService);
    private route = inject(ActivatedRoute);
    private notifySrv = inject(NotifyService);

    assegnazione = signal<Assegnazione | null>(null);
    loading = signal(true);
    busy = signal(false);
    error = signal<string | null>(null);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id') ?? '';
        this.apiSrv.assegnazione(id).subscribe({
            next: (assegnazione) => {
                this.assegnazione.set(assegnazione);
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set(errorMessage(err));
                this.loading.set(false);
            },
        });
    }

    completa() {
        const assegnazione = this.assegnazione();
        if (!assegnazione) return;
        if (!confirm(`Segnare come completato il corso "${assegnazione.corso.titolo}"?`)) {
            return;
        }

        this.busy.set(true);
        this.apiSrv.completaAssegnazione(assegnazione.id).subscribe({
            next: (updated) => {
                this.assegnazione.set(updated);
                this.busy.set(false);
                this.notifySrv.ok('Corso segnato come completato');
            },
            error: (err) => {
                this.busy.set(false);
                this.notifySrv.error(errorMessage(err));
            },
        });
    }
}
