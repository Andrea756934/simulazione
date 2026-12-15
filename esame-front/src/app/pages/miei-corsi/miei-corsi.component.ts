import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { Assegnazione, STATI, statoBadgeClass } from '../../entities';

type Vista = 'tutti' | 'daFare' | 'completati';

@Component({
    selector: 'app-miei-corsi',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './miei-corsi.component.html',
    styleUrl: './miei-corsi.component.css',
})
export class MieiCorsiComponent implements OnInit {
    protected statoBadgeClass = statoBadgeClass;

    protected fb = inject(FormBuilder);
    protected apiSrv = inject(ApiService);
    protected notifySrv = inject(NotifyService);
    private destroyRef = inject(DestroyRef);

    stati = STATI;
    viste = [
        { key: 'tutti', label: 'Tutti' },
        { key: 'daFare', label: 'Da completare o scaduti' },
        { key: 'completati', label: 'Completati' },
    ] as const;

    vista = signal<Vista>('tutti');
    loading = signal(true);
    busy = signal('');
    lista = signal<Assegnazione[]>([]);
    categorie = signal<string[]>([]);

    filterForm = this.fb.group({
        stato: [''],
        categoria: [''],
        scadenzaDa: [''],
        scadenzaA: [''],
    });

    visibili = computed(() => this.filtra(this.lista(), this.vista()));

    ngOnInit() {
        this.filterForm.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.load());

        // le categorie disponibili derivano dai propri corsi (un dipendente non vede il catalogo)
        this.apiSrv.assegnazioni().subscribe({
            next: (list) =>
                this.categorie.set([...new Set(list.map((a) => a.corso.categoria))].sort()),
            error: () => {},
        });

        this.load();
    }

    private filtra(list: Assegnazione[], vista: string) {
        if (vista === 'daFare') {
            return list.filter((a) => a.stato === 'Assegnato' || a.stato === 'Scaduto');
        }
        if (vista === 'completati') {
            return list.filter((a) => a.stato === 'Completato');
        }
        return list;
    }

    contaVista(vista: string) {
        return this.filtra(this.lista(), vista).length;
    }

    load() {
        this.loading.set(true);
        const { stato, categoria, scadenzaDa, scadenzaA } = this.filterForm.getRawValue();

        this.apiSrv.assegnazioni({
            stato: stato ?? '',
            categoria: categoria ?? '',
            scadenzaDa: scadenzaDa ?? '',
            scadenzaA: scadenzaA ?? '',
        }).subscribe({
            next: (list) => {
                this.lista.set(list);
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
            { stato: '', categoria: '', scadenzaDa: '', scadenzaA: '' },
            { emitEvent: false }
        );
        this.load();
    }

    completa(assegnazione: Assegnazione) {
        if (!confirm(`Segnare come completato il corso "${assegnazione.corso.titolo}"?`)) {
            return;
        }

        this.busy.set(assegnazione.id);
        this.apiSrv.completaAssegnazione(assegnazione.id).subscribe({
            next: () => {
                this.busy.set('');
                this.notifySrv.ok('Corso segnato come completato');
                this.load();
            },
            error: (err) => {
                this.busy.set('');
                this.notifySrv.error(errorMessage(err));
            },
        });
    }
}
