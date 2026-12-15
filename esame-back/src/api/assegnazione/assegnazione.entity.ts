import { Corso } from "../corso/corso.entity";
import { User } from "../user/user.entity";

export const STATI = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] as const;
export type Stato = typeof STATI[number];

export type Assegnazione = {
    id: string,
    corso: Corso,
    dipendente: User,
    dataAssegnazione: string,
    dataScadenza: string,
    stato: Stato,
    dataCompletamento: string | null
}
