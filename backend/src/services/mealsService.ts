import * as catalog from '../database/catalog';
import type { Recipe } from '../generated/prisma/client';
import { HttpError } from '../http';
import { pagination, result } from '../pagination';

async function read<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    const code = (error as { code?: string })?.code;
    if (code === 'P2024' || code === 'P1008')
      throw new HttpError(504, 'O catálogo demorou para responder.');
    throw new HttpError(503, 'Catálogo indisponível. Tente novamente.');
  }
}
function field(s: string) {
  if (typeof s !== 'string' || !s.trim() || s.length > 191)
    throw new HttpError(503, 'Dados de catálogo inválidos.');
  return s;
}
function card(row: Recipe) {
  if (!/^\d{1,12}$/.test(row.id) || row.image !== `/receitas/${row.id}.svg`)
    throw new HttpError(503, 'Receita inválida.');
  return {
    idMeal: row.id,
    strMeal: field(row.name),
    strCategory: field(row.categoryName),
    strArea: 'Brasil',
    strMealThumb: row.image,
    strDescription: row.description,
    strTags: field(row.categoryName),
  };
}
export function getMeals(search: string, page?: unknown, category?: string) {
  const window = page === undefined ? undefined : pagination(page);
  return read(async () =>
    result(page, (await catalog.rows(search, category, window)).map(card)),
  );
}
export const getCategories = () =>
  read(async () =>
    (await catalog.categories()).map(({ name }) => ({
      strCategory: field(name),
    })),
  );
export const filterByCategory = (category: string, page?: unknown) =>
  getMeals('', page, category);
export const getMealById = (id: string) =>
  read(async () => {
    const row = await catalog.detail(id);
    if (!row) throw new HttpError(404, 'Receita não encontrada.');
    if (
      row.id !== id ||
      !row.instructions?.trim() ||
      !row.description?.trim() ||
      !row.ingredients.length ||
      row.ingredients.length > 20
    )
      throw new HttpError(503, 'Detalhe inválido.');
    const fields: Record<string, string> = {};
    row.ingredients.forEach(({ name, measure }, i) => {
      fields[`strIngredient${i + 1}`] = field(name);
      fields[`strMeasure${i + 1}`] = field(measure);
    });
    return { ...card(row), strInstructions: row.instructions, ...fields };
  });
