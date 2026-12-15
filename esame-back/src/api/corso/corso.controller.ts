import { NextFunction, Response } from "express";
import corsoService from "./corso.service";
import { corsoDto, corsoFilterDto } from "./corso.dto";
import { TypedRequest } from "../../lib/typed-request.interface";
import { WrongRoleError } from "../../errors/wrong-role.error";

export const list = async (req: TypedRequest<unknown, corsoFilterDto>, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    const { categoria, attivo } = req.query;
    res.json(await corsoService.list({
      categoria,
      attivo: attivo === undefined ? undefined : attivo === 'true'
    }));
  }
  catch (err) {
    next(err);
  }
}

export const categorie = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    res.json(await corsoService.categorie());
  }
  catch (err) {
    next(err);
  }
}

export const getById = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    res.json(await corsoService.getById(req.params.id as string));
  }
  catch (err) {
    next(err);
  }
}

export const add = async (req: TypedRequest<corsoDto>, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    const corso = {
      ...req.body,
      descrizione: req.body.descrizione ?? '',
      obbligatorio: req.body.obbligatorio ?? false,
      attivo: req.body.attivo ?? true
    };

    res.status(201).json(await corsoService.add(corso));
  }
  catch (err) {
    next(err);
  }
}

export const update = async (req: TypedRequest<corsoDto>, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    res.json(await corsoService.update(req.params.id as string, req.body));
  }
  catch (err) {
    next(err);
  }
}

export const deactivate = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    res.json(await corsoService.deactivate(req.params.id as string));
  }
  catch (err) {
    next(err);
  }
}

export const remove = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'referente') {
      throw new WrongRoleError();
    }

    await corsoService.remove(req.params.id as string);
    res.status(204).end();
  }
  catch (err) {
    next(err);
  }
}
