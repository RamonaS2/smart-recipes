import { isIP } from 'node:net';
import type { RequestHandler } from 'express';
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function valid(condition: unknown): asserts condition {
  if (!condition) throw new HttpError(400, 'Dados inválidos.');
}
export function recipeId(id: unknown) {
  valid(typeof id === 'string' && /^\d{1,12}$/.test(id));
  return id;
}
// Um único salto, com IP exato. O proxy deve substituir X-Forwarded-For.
export function trustedProxy(address?: string) {
  if (address === undefined) return false;
  if (!isIP(address)) throw Error('TRUSTED_PROXY_IP inválido');
  return (ip: string, hop: number) => hop === 0 && ip === address;
}
// Janela fixa por processo.
export function limit(max: number, total = max * 5): RequestHandler {
  const hits = new Map<string, number>();
  let end = 0;
  let accepted = 0;
  return (req, res, next) => {
    if (Date.now() >= end) {
      hits.clear();
      accepted = 0;
      end = Date.now() + 60000;
    }
    const ip = req.ip || 'unknown';
    const n = hits.get(ip) || 0;
    if (n >= max || accepted >= total || (!n && hits.size >= 10000)) {
      res.set('Retry-After', String(Math.ceil((end - Date.now()) / 1000)));
      throw new HttpError(429, 'Aguarde antes de tentar novamente.');
    }
    accepted++;
    hits.set(ip, n + 1);
    next();
  };
}
