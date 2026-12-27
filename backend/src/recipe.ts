import { getMealById } from './services/mealsService';
import { valid, recipeId } from './http';
function field(value: unknown) {
  valid(typeof value === 'string' && value.trim() && value.length <= 191);
  return value.trim();
}
export async function recipe(body: unknown) {
  valid(
    body &&
      typeof body === 'object' &&
      Object.keys(body).length === 1 &&
      'recipeData' in body,
  );
  const data = body.recipeData;
  valid(data && typeof data === 'object');
  const {
    type,
    recipeId: id,
    name,
    image: url,
    category,
    nationality,
    tags,
  } = data as Record<string, unknown>;
  valid(type === 'meal' && url === `/receitas/${recipeId(id)}.svg`);
  valid(
    tags === undefined ||
      (Array.isArray(tags) &&
        tags.every((t) => typeof t === 'string') &&
        tags.join(',').length <= 191),
  );
  field(name);
  field(category);
  field(nationality);
  const meal = await getMealById(recipeId(id));
  return {
    recipeId: meal.idMeal,
    type,
    name: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory,
    nationality: meal.strArea,
  };
}

// Nunca carregar mídia de um provedor antigo nem associar por coincidência numérica.
export function snapshot<
  T extends { recipeId: string | null; legacyId: string | null; image: string },
>({ legacyId, ...row }: T) {
  if (row.recipeId !== null) return row;
  return {
    ...row,
    recipeId: `legacy-${legacyId}`,
    legacy: true,
    image: '/receitas/legacy.svg',
  };
}
