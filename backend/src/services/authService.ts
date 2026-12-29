import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { Prisma } from '../generated/prisma/client';
import prisma from '../database/prismaClient';
import { HttpError } from '../http';
const secret = process.env.JWT_SECRET || '';
if (Buffer.byteLength(secret) < 32)
  throw Error('Configure JWT_SECRET com pelo menos 32 bytes aleatórios.');
const invalid = () => new HttpError(401, 'E-mail ou senha incorretos.');
const issue = (subject: string) => ({
  token: jwt.sign({}, secret, {
    subject,
    issuer: 'smart-recipes',
    audience: 'web',
    expiresIn: '30m',
    algorithm: 'HS256',
  }),
});
let active = 0;
async function derive(password: string, salt: string) {
  if (active >= 2) throw new HttpError(503, 'Tente novamente em instantes.');
  active++;
  try {
    return await new Promise<Buffer>((resolve, reject) =>
      scrypt(
        password,
        salt,
        64,
        { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
        (err, key) => (err ? reject(err) : resolve(key)),
      ),
    );
  } finally {
    active--;
  }
}
export async function registerUser(email: string, password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt);
  try {
    const user = await prisma.user.create({
      data: { email, password: `scrypt1$${salt}$${key.toString('base64')}` },
    });
    return issue(user.id);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    )
      throw new HttpError(409, 'Não foi possível cadastrar este e-mail.');
    throw err;
  }
}
export async function loginRequest(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  const parts = /^scrypt1\$([a-f0-9]{32})\$([A-Za-z0-9+/]{86}==)$/.exec(
    user?.password || '',
  );
  const key = await derive(password, parts?.[1] ?? '0'.repeat(32));
  if (!user || !parts || !timingSafeEqual(key, Buffer.from(parts[2], 'base64')))
    throw invalid();
  return issue(user.id);
}
export async function eraseAccount(id: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  const parts = /^scrypt1\$([a-f0-9]{32})\$([A-Za-z0-9+/]{86}==)$/.exec(
    user?.password || '',
  );
  if (
    !user ||
    !parts ||
    !timingSafeEqual(
      await derive(password, parts[1]),
      Buffer.from(parts[2], 'base64'),
    )
  )
    throw new HttpError(403, 'Confira a senha atual.');
  // As duas coleções usam ON DELETE CASCADE. Não excluir uma conta cuja senha mudou.
  const deleted = await prisma.user.deleteMany({
    where: { id, password: user.password },
  });
  if (!deleted.count)
    throw new HttpError(409, 'Conta alterada. Entre novamente.');
}
export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    const token = /^Bearer (\S+)$/.exec(req.get('authorization') || '')?.[1];
    const payload = jwt.verify(token || '', secret, {
      algorithms: ['HS256'],
      issuer: 'smart-recipes',
      audience: 'web',
      maxAge: '30m',
    });
    if (typeof payload === 'string' || !payload.sub || !payload.exp)
      throw invalid();
    res.locals.userId = payload.sub;
  } catch {
    throw new HttpError(401, 'Sessão inválida ou expirada.');
  }
  const user = await prisma.user.findUnique({
    where: { id: res.locals.userId },
    select: { id: true },
  });
  if (!user) throw new HttpError(401, 'Sessão inválida ou expirada.');
  next();
};
