import { request, type Recipe, type Entry } from './api';
export const getDoneRecipes = (page: number) =>
  request<{
    items: (Recipe & { tags: string | null; doneDate: string })[];
    hasMore: boolean;
  }>(`/done-recipes?page=${page}`);
export const addDoneRecipe = (recipeData: Entry & { tags: string[] }) =>
  request('/done-recipes', 'POST', { recipeData });
