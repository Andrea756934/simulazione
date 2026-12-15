import { Router } from "express";
import { academy } from "./statistiche.controller";
import { isAuthenticated } from "../../lib/auth/authenticated-middleware";
import { validate } from "../../lib/validation-middleware";
import { statisticheFilterDto } from "./statistiche.dto";

const router = Router();

// le statistiche sono visibili solo ai referenti Academy
router.use(isAuthenticated);

router.get('/academy', validate(statisticheFilterDto, 'query'), academy);

export default router;
