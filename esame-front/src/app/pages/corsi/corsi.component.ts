import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../services/api.service';
import { NotifyService } from '../../services/notify.service';
import { errorMessage } from '../../utils/http-error';
import { Corso } from '../../entities';

@Component({
    selector: 'app-corsi',
    imports: [ReactiveFormsModule],
    templateUrl: './corsi.component.html',
    styleUrl: './corsi.component.css',
})
export class CorsiComponent implements OnInit {
    protected fb = inject(FormBuilder);
    protected apiSrv = inject(ApiService);
    protected notifySrv = inject(NotifyService);
    private destroyRef = inject(DestroyRef);

    corsi = signal<Corso[]>([]);
    categorie = signal<string[]>([]);
    loading = signal(true);
    saving = signal(false);
    formVisible = signal(false);
    editingId = signal<string | null>(null);
    submitted = signal(false);
    formError = signal<string | null>(null);

    corsoForm = this.fb.group({
        titolo: ['', { validators: [Validators.required] }],
        categoria: ['', { validators: [Validators.required] }],
        durataOre: [1, { validators: [Validators.required, Validators.min(0.5)] }],
        descrizione: [''],
        obbligatorio: [false],
        attivo: [true],
    });

    filterForm = this.fb.group({
        categoria: [''],
        attivo: [''],
    });

    ngOnInit() {
        this.filterForm.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.load());

        this.load();
    }

    load() {
        this.loading.set(true);
        const { categoria, attivo } = this.filterForm.value;

        this.apiSrv.categorie().subscribe({
            next: (list) => this.categorie.set(list),
            error: () => {},
        });

        this.apiSrv.corsi({ categoria: categoria ?? '', attivo: attivo ?? '' }).subscribe({
            next: (list) => {
                this.corsi.set(list);
                this.loading.set(false);
            },
            error: (err) => {
                this.notifySrv.error(errorMessage(err));
                this.loading.set(false);
            },
        });
    }

    nuovo() {
        this.formError.set(null);
        this.submitted.set(false);
        this.editingId.set(null);
        this.corsoForm.reset({
            titolo: '',
            categoria: '',
            durataOre: 1,
            descrizione: '',
            obbligatorio: false,
            attivo: true,
        });
        this.formVisible.set(true);
    }

    modifica(corso: Corso) {
        this.formError.set(null);
        this.submitted.set(false);
        this.editingId.set(corso.id);
        this.corsoForm.reset({
            titolo: corso.titolo,
            categoria: corso.categoria,
            durataOre: corso.durataOre,
            descrizione: corso.descrizione,
            obbligatorio: corso.obbligatorio,
            attivo: corso.attivo,
        });
        this.formVisible.set(true);
    }

    annulla() {
        this.formVisible.set(false);
        this.editingId.set(null);
        this.formError.set(null);
    }

    salva() {
        this.submitted.set(true);
        if (this.corsoForm.invalid) {
            return;
        }

        const value = this.corsoForm.getRawValue();
        if (!(Number(value.durataOre) > 0)) {
            return;
        }

        this.saving.set(true);
        this.formError.set(null);
        const id = this.editingId();
        const body: Partial<Corso> = {
            titolo: value.titolo ?? '',
            descrizione: value.descrizione ?? '',
            categoria: value.categoria ?? '',
            durataOre: Number(value.durataOre),
            obbligatorio: !!value.obbligatorio,
            attivo: !!value.attivo,
        };

        const request = id
            ? this.apiSrv.modificaCorso(id, body)
            : this.apiSrv.creaCorso(body);

        request.subscribe({
            next: () => {
                this.saving.set(false);
                this.formVisible.set(false);
                this.editingId.set(null);
                this.notifySrv.ok(id ? 'Corso aggiornato' : 'Corso creato');
                this.load();
            },
            error: (err) => {
                this.saving.set(false);
                this.formError.set(errorMessage(err));
            },
        });
    }

    disattiva(corso: Corso) {
        if (!confirm(`Disattivare il corso "${corso.titolo}"? Non potrà più essere assegnato.`)) {
            return;
        }

        this.apiSrv.disattivaCorso(corso.id).subscribe({
            next: () => {
                this.notifySrv.ok('Corso disattivato');
                this.load();
            },
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
    }

    elimina(corso: Corso) {
        if (!confirm(`Eliminare definitivamente il corso "${corso.titolo}"?`)) {
            return;
        }

        this.apiSrv.eliminaCorso(corso.id).subscribe({
            next: () => {
                this.notifySrv.ok('Corso eliminato');
                this.load();
            },
            error: (err) => this.notifySrv.error(errorMessage(err)),
        });
    }
}
