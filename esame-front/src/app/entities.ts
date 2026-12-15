export type Role = 'dipendente' | 'referente';

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    picture: string;
    role: Role;
};

export type Corso = {
    id: string;
    titolo: string;
    descrizione: string;
    categoria: string;
    durataOre: number;
    obbligatorio: boolean;
    attivo: boolean;
};

export const STATI = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] as const;
export type Stato = typeof STATI[number];

export type Assegnazione = {
    id: string;
    corso: Corso;
    dipendente: User;
    dataAssegnazione: string;
    dataScadenza: string;
    stato: Stato;
    dataCompletamento: string | null;
};

export type StatisticaAcademy = {
    mese: string;
    categoria: string;
    numeroAssegnazioni: number;
    numeroCompletamenti: number;
    percentualeCompletamento: number;
};

export type AssegnazioneFilters = {
    stato?: string;
    categoria?: string;
    corsoId?: string;
    dipendenteId?: string;
    scadenzaDa?: string;
    scadenzaA?: string;
};

export const statoBadgeClass = (stato: Stato | string): string => {
    switch (stato) {
        case 'Assegnato':
            return 'text-bg-primary';
        case 'Completato':
            return 'text-bg-success';
        case 'Scaduto':
            return 'text-bg-danger';
        case 'Annullato':
            return 'text-bg-secondary';
        default:
            return 'text-bg-light';
    }
};
