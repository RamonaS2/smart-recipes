import prisma from '../database/prismaClient';
import { snapshot, type recipe } from '../recipe';
import { Prisma } from '../generated/prisma/client';
import { HttpError } from '../http';
export const list = (
  userId: string,
  window: { skip: number; take: number },
  recipeId?: string,
) =>
  prisma.favoriteRecipe
    .findMany({
      ...window,
      where: { userId, recipeId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        recipeId: true,
        legacyId: true,
        type: true,
        name: true,
        image: true,
        category: true,
        nationality: true,
      },
    })
    .then((rows) => rows.map(snapshot));
export async function add(
  userId: string,
  data: Awaited<ReturnType<typeof recipe>>,
) {
  try {
    await prisma.favoriteRecipe.create({ data: { ...data, userId } });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    )
      throw new HttpError(409, 'Receita já favoritada.');
    throw err;
  }
}
export const remove = (userId: string, recipeId: string) =>
  prisma.favoriteRecipe.deleteMany({ where: { userId, recipeId } });
export const removeLegacy = (userId: string, legacyId: string) =>
  prisma.favoriteRecipe.deleteMany({
    where: { userId, legacyId, recipeId: null },
  });
