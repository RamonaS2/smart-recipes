import db from './prismaClient';
import type { Prisma } from '../generated/prisma/client';

export function rows(
  search: string,
  categoryName?: string,
  page?: { skip: number; take: number },
) {
  // Os curingas do LIKE devem ser pesquisados literalmente.
  const literal = search.replace(/[\\%_]/g, '\\$&');
  const where: Prisma.RecipeWhereInput = {
    categoryName,
    ...(search ? { name: { contains: literal } } : {}),
  };
  return db.recipe.findMany({ where, orderBy: { id: 'asc' }, ...page });
}
export const categories = () =>
  db.category.findMany({ orderBy: { name: 'asc' } });
export const detail = (id: string) =>
  db.recipe.findUnique({
    where: { id },
    include: { ingredients: { orderBy: { position: 'asc' } } },
  });
