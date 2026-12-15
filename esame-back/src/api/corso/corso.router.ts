import { Router } from "express";
import { add, categorie, deactivate, getById, list, remove, update } from "./corso.controller";
import { isAuthenticated } from "../../lib/auth/authenticated-middleware";
import { validate } from "../../lib/validation-middleware";
import { IdParams } from "../../lib/id-params";
import { corsoDto, corsoFilterDto } from "./corso.dto";

const router = Router();

// il catalogo è gestito e consultabile solo dai referenti Academy
router.use(isAuthenticated);

router.get('/', validate(corsoFilterDto, 'query'), list);
router.get('/categorie', categorie);
router.get('/:id', getById);
router.post('/', validate(corsoDto, 'body'), add);
router.put('/:id/disattiva', deactivate);
router.put('/:id', update);
router.delete('/:id', remove);

export default router;
