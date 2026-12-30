import { pagination, result } from '../pagination';
import type { RequestHandler } from 'express';
import * as service from '../services/doneService';
import { recipe } from '../recipe';
import { revisionOf } from '../services/progressService';
export const getDoneRecipes: RequestHandler = async (req, res) => {
  const { page } = req.query;
  const rows = await service.list(res.locals.userId, pagination(page));
  res.json(result(page, rows));
};
export const addDoneRecipe: RequestHandler = async (req, res) => {
  const { revision, ...payload } = req.body ?? {};
  const data = await recipe(payload);
  await service.add(res.locals.userId, data, revisionOf(revision));
  res.status(201).json({ recipeId: data.recipeId });
};
