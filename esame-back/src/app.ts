import 'reflect-metadata';
import express, { Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import bodyParser from 'body-parser';
import passport from 'passport';
import mongoose from 'mongoose';
import apiRouter from './api/routes';

import './lib/auth/local/local.strategy';
import './lib/auth/jwt/jwt.strategy';

import { errorHandlers } from './errors';

let connPromise: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<void> {
    if (mongoose.connection.readyState === 1) {
        return;
    }
    if (!connPromise) {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error('La variabile MONGO_URI non è definita');
        }
        connPromise = mongoose.connect(mongoUri).catch((err) => {
            connPromise = null;
            throw err;
        });
    }
    await connPromise;
}

const app = express();

app.use(cors());
app.use(morgan('tiny'));
app.use(bodyParser.json());
app.use(passport.initialize());

app.use(async (req: Request, res: Response, next: NextFunction) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        next(err);
    }
});

app.use('/api', apiRouter);
app.use(errorHandlers);

export default app;