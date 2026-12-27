import prisma from '../database/prismaClient';
import { snapshot, type recipe } from '../recipe';
export const list = (userId: string, window: { skip: number; take: number }) =>
  prisma.doneRecipe
    .findMany({
      ...window,
      where: { userId },
      orderBy: [{ doneDate: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        recipeId: true,
        legacyId: true,
        type: true,
        name: true,
        image: true,
        category: true,
        nationality: true,
        doneDate: true,
        tags: true,
      },
    })
    .then((rows) => rows.map(snapshot));
export const add = (
  userId: string,
  data: Awaited<ReturnType<typeof recipe>>,
  tags?: string,
) => prisma.doneRecipe.create({ data: { ...data, userId, tags } });
