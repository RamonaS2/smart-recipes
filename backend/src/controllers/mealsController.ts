import type { RequestHandler } from 'express';
import * as service from '../services/mealsService';
import { recipeId, valid } from '../http';
export const listMeals: RequestHandler = async (req, res) => {
  const s = req.query.search ?? '';
  valid(typeof s === 'string' && s.length <= 80);
  res.json(await service.getMeals(s.trim(), req.query.page));
};
export const listCategories: RequestHandler = async (_req, res) => {
  res.json(await service.getCategories());
};
export const filterBy: RequestHandler = async (req, res) => {
  const c = req.query.category;
  valid(typeof c === 'string' && c.trim() && c.length <= 80);
  res.json(await service.filterByCategory(c.trim(), req.query.page));
};
export const getById: RequestHandler = async (req, res) => {
  res.json(await service.getMealById(recipeId(req.params.id)));
};
