import { valid } from './http';
const size = 12;
const maxPage = 10000;
export function pagination(value: unknown) {
  if (value === undefined) return { skip: 0, take: size };
  valid(
    typeof value === 'string' &&
      /^[1-9][0-9]{0,4}$/.test(value) &&
      Number(value) <= maxPage,
  );
  return { skip: (Number(value) - 1) * size, take: size + 1 };
}
export function result<T>(value: unknown, rows: T[]) {
  // Clientes sem paginação ainda recebem um array, limitado à primeira página.
  return value === undefined
    ? rows
    : {
        items: rows.slice(0, size),
        hasMore: rows.length > size && Number(value) < maxPage,
      };
}
