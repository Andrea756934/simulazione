import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { Assegnazione, Corso, STATI, User, statoBadgeClass } from '../../entities';

type ModificaMeta = {
    id: string;
    titolo: string;
    dipendente: string;
    dataAssegnazione: string;
};

@Component({
    selector: 'app-assegnazioni',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './assegnazioni.component.html',
    styleUrl: './assegnazioni.component.css',
})
export class AssegnazioniComponent implements OnInit {
    protected statoBadgeClass = statoBadgeClass;

    protected fb = inject(FormBuilder);
    protected apiSrv = inject(ApiService);
    protected notifySrv = inject(NotifyService);
    private destroyRef = inject(DestroyRef);

    stati = STATI;
    oggi = new Date().toISOString().substring(0, 10);

    lista = signal<Assegnazione[]>([]);
    dipendenti = signal<User[]>([]);
    corsi = signal<Corso[]>([]);
    categorie = signal<string[]>([]);
    corsiAttivi = computed(() => this.corsi().filter((corso) => corso.attivo));
    loading = signal(true);
    saving = signal(false);

    nuovaVisible = signal(false);
    nuovaSubmitted = signal(false);
    modificaMeta = signal<ModificaMeta | null>(null);
    modificaSubmitted = signal(false);

    nuovaForm = this.fb.group({
        dipendenteId: ['', { validators: [Validators.required] }],
        corsoId: ['', { validators: [Validators.required] }],
        dataScadenza: ['', { validators: [Validators.required] }],
    });

    modificaForm = this.fb.group({
        dataScadenza: ['', { validators: [Validators.required] }],
        stato: ['Assegnato', { validators: [Validators.required] }],
    });

    filterForm = this.fb.group({
        dipendenteId: [''],
        corsoId: [''],
        categoria: [''],
        stato: [''],
    });

    ngOnInit() {
        this.filterForm.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.load());

        this.apiSrv.dipendenti().subscribe({
            next: (list) => this.dipendenti.set(list),
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
        this.apiSrv.corsi().subscribe({
            next: (list) => this.corsi.set(list),
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
        this.apiSrv.categorie().subscribe({
            next: (list) => this.categorie.set(list),
            error: () => {},
        });

        this.load();
    }

    load() {
        this.loading.set(true);
        const { dipendenteId, corsoId, categoria, stato } = this.filterForm.getRawValue();

        this.apiSrv.assegnazioni({
            dipendenteId: dipendenteId ?? '',
            corsoId: corsoId ?? '',
            categoria: categoria ?? '',
            stato: stato ?? '',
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

    nuova() {
        this.modificaMeta.set(null);
        this.nuovaSubmitted.set(false);
        this.nuovaForm.reset({ dipendenteId: '', corsoId: '', dataScadenza: '' });
        this.nuovaVisible.set(true);
    }

    crea() {
        this.nuovaSubmitted.set(true);
        if (this.nuovaForm.invalid) {
            return;
        }

        const value = this.nuovaForm.getRawValue();
        this.saving.set(true);

        this.apiSrv.creaAssegnazione({
            dipendenteId: value.dipendenteId ?? '',
            corsoId: value.corsoId ?? '',
            dataScadenza: value.dataScadenza ?? '',
        }).subscribe({
            next: () => {
                this.saving.set(false);
                this.nuovaVisible.set(false);
                this.notifySrv.ok('Corso assegnato');
                this.load();
            },
            error: (err) => {
                this.saving.set(false);
                this.notifySrv.error(errorMessage(err));
            },
        });
    }

    modifica(assegnazione: Assegnazione) {
        this.nuovaVisible.set(false);
        this.modificaSubmitted.set(false);
        this.modificaMeta.set({
            id: assegnazione.id,
            titolo: assegnazione.corso.titolo,
            dipendente: assegnazione.dipendente.fullName,
            dataAssegnazione: assegnazione.dataAssegnazione,
        });
        this.modificaForm.reset({
            dataScadenza: assegnazione.dataScadenza,
            stato: assegnazione.stato,
        });
    }

    salvaModifica() {
        this.modificaSubmitted.set(true);
        const meta = this.modificaMeta();
        if (!meta || this.modificaForm.invalid) {
            return;
        }

        const value = this.modificaForm.getRawValue();
        this.saving.set(true);

        this.apiSrv.modificaAssegnazione(meta.id, {
            dataScadenza: value.dataScadenza ?? '',
            stato: value.stato ?? '',
        }).subscribe({
            next: () => {
                this.saving.set(false);
                this.modificaMeta.set(null);
                this.notifySrv.ok('Assegnazione aggiornata');
                this.load();
            },
            error: (err) => {
                this.saving.set(false);
                this.notifySrv.error(errorMessage(err));
            },
        });
    }

    annulla(assegnazione: Assegnazione) {
        if (!confirm(`Annullare l'assegnazione di "${assegnazione.corso.titolo}" a ${assegnazione.dipendente.fullName}?`)) {
            return;
        }

        this.apiSrv.annullaAssegnazione(assegnazione.id).subscribe({
            next: () => {
                this.notifySrv.ok('Assegnazione annullata');
                this.load();
            },
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
    }

    elimina(assegnazione: Assegnazione) {
        if (!confirm(`Eliminare definitivamente l'assegnazione di "${assegnazione.corso.titolo}" a ${assegnazione.dipendente.fullName}?`)) {
            return;
        }

        this.apiSrv.eliminaAssegnazione(assegnazione.id).subscribe({
            next: () => {
                this.notifySrv.ok('Assegnazione eliminata');
                this.load();
            },
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
    }
}
