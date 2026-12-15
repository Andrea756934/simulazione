import { NextFunction, Response } from "express";
import statisticheService from "./statistiche.service";
import { statisticheFilterDto } from "./statistiche.dto";
import { TypedRequest } from "../../lib/typed-request.interface";
import { WrongRoleError } from "../../errors/wrong-role.error";

export const academy = async (req: TypedRequest<unknown, statisticheFilterDto>, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    res.json(await statisticheService.academy(req.query));
  }
  catch (err) {
    next(err);
  }
}
