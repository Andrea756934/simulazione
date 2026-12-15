import { Router } from "express";
import authRouter from './auth/auth.router';
import userRouter from './user/user.routes';
import corsoRouter from './corso/corso.routes';
import assegnazioneRouter from './assegnazione/assegnazione.routes';
import statisticheRouter from './statistiche/statistiche.routes';

const router = Router();

router.use('/corso', corsoRouter);
router.use('/assegnazione', assegnazioneRouter);
router.use('/statistiche', statisticheRouter);
router.use('/user', userRouter);
router.use(authRouter);

export default router;
