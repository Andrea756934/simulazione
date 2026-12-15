import { NextFunction, Request, Response } from "express";

export class businessRuleError extends Error {
    status: number;

    constructor(message = 'violazione di una regola funzionale', status = 400) {
        super();
        this.name = 'business rule error';
        this.message = message;
        this.status = status;
    }
}

export const businessRuleHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof businessRuleError) {
        res.status(err.status);
        res.json({
            error: err.name,
            message: err.message
        });
    } else {
        next(err);
    }
}
