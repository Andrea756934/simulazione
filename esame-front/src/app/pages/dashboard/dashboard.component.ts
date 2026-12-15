import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { Assegnazione, statoBadgeClass } from '../../entities';

@Component({
    selector: 'app-dashboard',
    imports: [RouterLink],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
    protected statoBadgeClass = statoBadgeClass;

    protected authSrv = inject(AuthService);
    protected apiSrv = inject(ApiService);
    private notifySrv = inject(NotifyService);

    loading = signal(true);
    assegnazioni = signal<Assegnazione[]>([]);

    totale = computed(() =>
        this.assegnazioni().filter((a) => a.stato !== 'Annullato').length
    );

    prossime = computed(() =>
        this.assegnazioni()
            .filter((a) => a.stato === 'Assegnato' || a.stato === 'Scaduto')
            .slice(0, 5)
    );

    conteggio(stato: string) {
        return this.assegnazioni().filter((a) => a.stato === stato).length;
    }

    ngOnInit() {
        this.apiSrv.assegnazioni().subscribe({
            next: (list) => {
                this.assegnazioni.set(list);
                this.loading.set(false);
            },
            error: (err) => {
                this.notifySrv.error(errorMessage(err));
                this.loading.set(false);
            },
        });
    }
}
