import { request } from './api';
import type { MealDetail } from '../utils/recipeUtils';
type CatalogPage = { items: MealDetail[]; hasMore: boolean };
export const fetchMeals = (query = '', page = 1) =>
  request<CatalogPage>(
    '/meals?search=' + encodeURIComponent(query) + `&page=${page}`,
  );
export const fetchCategories = () =>
  request<{ strCategory: string }[]>('/meals/categories');
export const fetchByCategory = (category: string, page = 1) =>
  request<CatalogPage>(
    '/meals/filter?category=' + encodeURIComponent(category) + `&page=${page}`,
  );
export const fetchMealById = (id: string) =>
  request<MealDetail>('/meals/' + encodeURIComponent(id));
