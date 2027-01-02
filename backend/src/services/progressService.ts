import { randomUUID } from 'node:crypto';
import db from '../database/prismaClient';
import { HttpError, valid } from '../http';
import { Prisma } from '../generated/prisma/client';

export function conflict(): never {
  throw new HttpError(409, 'Este preparo mudou. Recarregue para continuar.');
}
export function revisionOf(value: unknown) {
  valid(
    typeof value === 'string' &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
        value,
      ),
  );
  return value;
}
async function size(recipeId: string) {
  const n = await db.ingredient.count({ where: { recipeId } });
  if (!n || n > 20) throw new HttpError(404, 'Receita indisponível.');
  return n;
}
export async function load(userId: string, recipeId: string) {
  await size(recipeId);
  const row = await db.progress.findUnique({
    where: { userId_recipeId: { userId, recipeId } },
  });
  return row
    ? { checked: JSON.parse(row.checked) as number[], revision: row.revision }
    : { checked: [], revision: null };
}
export async function save(userId: string, recipeId: string, body: unknown) {
  valid(
    body &&
      typeof body === 'object' &&
      'checked' in body &&
      'revision' in body &&
      Object.keys(body).length === 2,
  );
  const { checked, revision } = body;
  valid(
    Array.isArray(checked) &&
      checked.length <= 20 &&
      new Set(checked).size === checked.length,
  );
  const n = await size(recipeId);
  valid(checked.every((x) => Number.isInteger(x) && x >= 0 && x < n));
  const data = { revision: randomUUID(), checked: JSON.stringify(checked) };
  if (revision === null) {
    try {
      await db.progress.create({ data: { userId, recipeId, ...data } });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      )
        conflict();
      throw err;
    }
  } else {
    const where = { userId, recipeId, revision: revisionOf(revision) };
    // Substituição atômica sem conceder UPDATE às chaves da tabela.
    await db.$transaction(async (tx) => {
      const { count } = await tx.progress.deleteMany({ where });
      if (count !== 1) conflict();
      await tx.progress.create({ data: { userId, recipeId, ...data } });
    });
  }
  return { checked, revision: data.revision };
}
