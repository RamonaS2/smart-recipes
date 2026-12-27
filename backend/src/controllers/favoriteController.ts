import { pagination, result } from '../pagination';
import { recipeId } from '../http';
import type { RequestHandler } from 'express';
import * as service from '../services/favoriteService';
import { recipe } from '../recipe';
export const getFavorites: RequestHandler = async (req, res) => {
  const { page } = req.query;
  const filter =
    req.query.recipeId === undefined ? undefined : recipeId(req.query.recipeId);
  const rows = await service.list(res.locals.userId, pagination(page), filter);
  res.json(result(page, rows));
};
export const addFavorite: RequestHandler = async (req, res) => {
  const data = await recipe(req.body);
  await service.add(res.locals.userId, data);
  res.status(201).json({ recipeId: data.recipeId });
};
export const removeFavorite: RequestHandler = async (req, res) => {
  const id = req.params.recipeId;
  if (typeof id === 'string' && /^legacy-\d{1,12}$/.test(id))
    await service.removeLegacy(res.locals.userId, id.slice(7));
  else await service.remove(res.locals.userId, recipeId(id));
  res.sendStatus(204);
};
