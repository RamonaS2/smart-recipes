import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client';

/**
 * Instância única do Prisma Client para toda a aplicação.
 * Evita a criação de múltiplas conexões com o banco de dados.
 */
const url = process.env.DATABASE_URL;
if (!url) throw Error('Configure DATABASE_URL.');
const adapter = new PrismaMariaDb(url);
const prisma = new PrismaClient({ adapter });

// Ponto de teste estável: não substituir métodos internos do cliente gerado.
export async function checkDatabase() {
  await prisma.$queryRaw`SELECT 1`;
}

export default prisma;
