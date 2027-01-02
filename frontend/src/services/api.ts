const base = import.meta.env.VITE_API_URL || '/api';
if (
  base !== '/api' &&
  (!/^https?:\/\//.test(base) ||
    new URL(base).origin !== base ||
    (import.meta.env.PROD &&
      !base.startsWith('https:') &&
      !base.startsWith('http://127.0.0.1:')))
)
  throw Error('VITE_API_URL inválida');
// A expiração local controla só a interface. A assinatura é verificada pela API.
export function remaining(token: string) {
  try {
    const [header, body, signature, extra] = token.split('.');
    if (!header || !signature || extra !== undefined) return 0;
    const { exp } = JSON.parse(
      atob(body.replace(/-/g, '+').replace(/_/g, '/')),
    );
    const ms = exp * 1000 - Date.now();
    return Number.isSafeInteger(exp) && ms > 0 && ms <= 2 ** 31 - 1 ? ms : 0;
  } catch {
    return 0;
  }
}
export function logout() {
  try {
    for (const key of ['access', 'email', 'progress'])
      sessionStorage.removeItem(key);
  } catch {
    // Armazenamento indisponível: a leitura também falha fechada.
  }
}
export function currentUser() {
  try {
    const email = sessionStorage.getItem('email');
    if (email && remaining(sessionStorage.getItem('access') || ''))
      return email;
  } catch {
    return '';
  }
  logout();
  return '';
}
export function watchSession() {
  if (!currentUser()) return;
  let timer: number;
  function check() {
    clearTimeout(timer);
    if (!currentUser()) return location.replace('/');
    timer = window.setTimeout(
      check,
      remaining(sessionStorage.getItem('access') || ''),
    );
  }
  check();
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', check);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('pageshow', check);
    document.removeEventListener('visibilitychange', check);
  };
}
export async function request<T>(
  path: string,
  method = 'GET',
  data?: unknown,
): Promise<T> {
  const privateRoute =
    /^\/(favorites|done-recipes|account|progress)(?:[/?]|$)/.test(path);
  const token =
    privateRoute && currentUser() ? sessionStorage.getItem('access') : null;
  if (privateRoute && !token) throw Error('Sessão expirada.');
  function ensureSession() {
    if (token && (!currentUser() || token !== sessionStorage.getItem('access')))
      throw Error('Sessão alterada.');
  }
  const unavailable =
    'Serviço temporariamente indisponível. ' +
    (method === 'GET' || path === '/login'
      ? 'Tente novamente em instantes.'
      : 'Confira se a operação foi concluída antes de repetir.');
  const res = await fetch(base + path, {
    method,
    signal: AbortSignal.timeout(90000),
    redirect: 'error',
    credentials: 'omit',
    headers: {
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  }).catch(() => {
    throw Error(unavailable);
  });
  if (res.status === 429)
    throw Error(
      'Limite temporário de tentativas. Aguarde um minuto e tente novamente.',
    );
  if (res.status >= 500) throw Error(unavailable);
  if (
    res.status === 401 &&
    token &&
    token === sessionStorage.getItem('access')
  ) {
    logout();
    location.replace('/');
  }
  ensureSession();
  if (res.status === 204) return undefined as T;
  const result = await res.json().catch(() => null);
  ensureSession();
  if (!result || typeof result !== 'object') throw Error(unavailable);
  if (!res.ok)
    throw Error(
      typeof result.message === 'string' ? result.message : unavailable,
    );
  return result;
}
export interface Recipe {
  legacy?: boolean;
  id: string;
  recipeId: string;
  type: string;
  nationality: string;
  category: string;
  name: string;
  image: string;
}
export type Entry = Omit<Recipe, 'id'>;
