import { pagination, result } from '../pagination';
import type { RequestHandler } from 'express';
import * as service from '../services/doneService';
import { recipe } from '../recipe';
export const getDoneRecipes: RequestHandler = async (req, res) => {
  const { page } = req.query;
  const rows = await service.list(res.locals.userId, pagination(page));
  res.json(result(page, rows));
};
export const addDoneRecipe: RequestHandler = async (req, res) => {
  const data = await recipe(req.body);
  await service.add(res.locals.userId, data, data.category);
  res.status(201).json({ recipeId: data.recipeId });
};
