import prisma from '../database/prismaClient';
import { valid } from '../http';
import { conflict } from './progressService';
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
  revision: string,
) =>
  prisma.$transaction(async (tx) => {
    const where = { userId, recipeId: data.recipeId, revision };
    const progress = await tx.progress.findFirst({
      where,
      select: { checked: true },
    });
    if (!progress) conflict();

    const n = await tx.ingredient.count({ where: { recipeId: data.recipeId } });
    const checked: unknown = JSON.parse(progress.checked);
    valid(
      n > 0 &&
        Array.isArray(checked) &&
        checked.length === n &&
        new Set(checked).size === n &&
        checked.every((i) => Number.isInteger(i) && i >= 0 && i < n),
    );

    const { count } = await tx.progress.deleteMany({ where });
    if (count !== 1) conflict();
    return tx.doneRecipe.create({
      data: { ...data, userId, tags: data.category },
    });
  });
