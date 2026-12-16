import 'reflect-metadata';
import { createServer } from 'http';
import app from './app';
import mongoose from 'mongoose';

mongoose.set('debug', true);
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
    throw new Error();
}
mongoose.connect(mongoUri)
    .then(_ => {
        createServer(app).listen(3000, () => {
            console.log('Server listening on port 3000');
        });
    })
    .catch(err => {
        console.error(err);
    })
