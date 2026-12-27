import { request, type Recipe, type Entry } from './api';
export const getFavorites = (page: number) =>
  request<{ items: Recipe[]; hasMore: boolean }>(`/favorites?page=${page}`);
export const addFavorite = (recipeData: Entry) =>
  request('/favorites', 'POST', { recipeData });
export const removeFavorite = (id: string) =>
  request('/favorites/' + encodeURIComponent(id), 'DELETE');
export const isFavorite = async (id: string) =>
  (await request<Recipe[]>('/favorites?recipeId=' + encodeURIComponent(id)))
    .length > 0;
