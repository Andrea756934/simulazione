import { HttpErrorResponse } from '@angular/common/http';

export const errorMessage = (err: unknown): string => {
    const error = err as HttpErrorResponse;
    if (error?.status === 0) {
        return 'Impossibile contattare il server. Riprova più tardi.';
    }
    return error?.error?.message ?? 'Si è verificato un errore imprevisto.';
};
