import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../services/api.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { StatisticaAcademy, User } from '../../entities';

@Component({
    selector: 'app-statistiche',
    imports: [ReactiveFormsModule],
    templateUrl: './statistiche.component.html',
    styleUrl: './statistiche.component.css',
})
export class StatisticheComponent implements OnInit {
    protected fb = inject(FormBuilder);
    protected apiSrv = inject(ApiService);
    protected notifySrv = inject(NotifyService);
    private destroyRef = inject(DestroyRef);

    righe = signal<StatisticaAcademy[]>([]);
    categorie = signal<string[]>([]);
    dipendenti = signal<User[]>([]);
    loading = signal(true);

    filterForm = this.fb.group({
        mese: [''],
        categoria: [''],
        dipendenteId: [''],
    });

    totali = computed(() => {
        const assegnati = this.righe().reduce((sum, row) => sum + row.numeroAssegnazioni, 0);
        const completati = this.righe().reduce((sum, row) => sum + row.numeroCompletamenti, 0);
        return {
            assegnati,
            completati,
            percentuale: assegnati ? Math.round((completati / assegnati) * 10000) / 100 : 0,
        };
    });

    ngOnInit() {
        this.filterForm.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.load());

        this.apiSrv.categorie().subscribe({
            next: (list) => this.categorie.set(list),
            error: () => {},
        });
        this.apiSrv.dipendenti().subscribe({
            next: (list) => this.dipendenti.set(list),
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });

        this.load();
    }

    load() {
        this.loading.set(true);
        const { mese, categoria, dipendenteId } = this.filterForm.getRawValue();

        this.apiSrv.statistiche({
            mese: mese ?? '',
            categoria: categoria ?? '',
            dipendenteId: dipendenteId ?? '',
        }).subscribe({
            next: (rows) => {
                this.righe.set(rows);
                this.loading.set(false);
            },
            error: (err) => {
                this.notifySrv.error(errorMessage(err));
                this.loading.set(false);
            },
        });
    }

    reset() {
        this.filterForm.reset(
            { mese: '', categoria: '', dipendenteId: '' },
            { emitEvent: false }
        );
        this.load();
    }
}
