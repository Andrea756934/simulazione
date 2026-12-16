import 'reflect-metadata';
import { createServer } from 'http';
import app, { connectDB } from './app';
import mongoose from 'mongoose';

mongoose.set('debug', true);

connectDB()
    .then(() => {
        createServer(app).listen(3000, () => {
            console.log('Server listening on port 3000');
        });
    })
    .catch((err) => {
        console.error(err);
    });