import { NextFunction, Response } from "express";
import assegnazioneService from "./assegnazione.service";
import { assegnazioneDto, assegnazioneFilterDto, assegnazioneUpdateDto } from "./assegnazione.dto";
import { TypedRequest } from "../../lib/typed-request.interface";

export const list = async (req: TypedRequest<unknown, assegnazioneFilterDto>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneService.list(req.query, req.user!));
  }
  catch (err) {
    next(err);
  }
}

export const getById = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneService.getById(req.params.id as string, req.user!));
  }
  catch (err) {
    next(err);
  }
}

export const add = async (req: TypedRequest<assegnazioneDto>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await assegnazioneService.add(req.body));
  }
  catch (err) {
    next(err);
  }
}

export const update = async (req: TypedRequest<assegnazioneUpdateDto>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneService.update(req.params.id as string, req.body));
  }
  catch (err) {
    next(err);
  }
}

export const complete = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneService.complete(req.params.id as string, req.user!));
  }
  catch (err) {
    next(err);
  }
}

export const cancel = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneService.cancel(req.params.id as string));
  }
  catch (err) {
    next(err);
  }
}

export const remove = async (req: TypedRequest, res: Response, next: NextFunction) => {
  try {
    await assegnazioneService.remove(req.params.id as string);
    res.status(204).end();
  }
  catch (err) {
    next(err);
  }
}
