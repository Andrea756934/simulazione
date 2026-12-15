import { Router } from "express";
import { add, cancel, complete, getById, list, remove, update } from "./assegnazione.controller";
import { isAuthenticated } from "../../lib/auth/authenticated-middleware";
import { validate } from "../../lib/validation-middleware";
import { assegnazioneDto, assegnazioneFilterDto, assegnazioneUpdateDto } from "./assegnazione.dto";

const router = Router();

router.use(isAuthenticated);

router.get('/', validate(assegnazioneFilterDto, 'query'), list);
router.get('/:id', getById);
router.post('/', validate(assegnazioneDto, 'body'), add);
router.put('/:id/completa', complete);
router.put('/:id/annulla', cancel);
router.put('/:id', validate(assegnazioneUpdateDto, 'body'), update);
router.delete('/:id', remove);

export default router;
