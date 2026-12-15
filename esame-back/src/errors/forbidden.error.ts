import { NextFunction, Request, Response } from "express";

export class forbiddenError extends Error {
    constructor(message = 'operation not authorized for this role') {
        super();
        this.name = 'forbidden error';
        this.message = message;
    }
}

export const forbiddenHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof forbiddenError) {
        res.status(403);
        res.json({
            error: err.name,
            message: err.message
        });
    } else {
        next(err);
    }
}
