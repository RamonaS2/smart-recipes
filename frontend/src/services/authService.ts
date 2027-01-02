import { logout, request, remaining } from './api';
let attempt = 0;
export function cancelLogin() {
  attempt++;
}
async function authenticate(path: string, email: string, password: string) {
  const id = ++attempt;
  const { token } = await request<{ token: string }>(path, 'POST', {
    email,
    password,
  });
  if (id !== attempt || !remaining(token)) throw Error('Sessão inválida.');
  logout();
  sessionStorage.setItem('access', token);
  sessionStorage.setItem('email', email.trim().toLowerCase());
}
export const loginRequest = (email: string, password: string) =>
  authenticate('/login', email, password);
export const registerRequest = (email: string, password: string) =>
  request<{ message: string }>('/login/register', 'POST', {
    email,
    password,
  }).then((result) => {
    if (!result?.message)
      throw Error(
        'Serviço temporariamente indisponível. Confira sua conta antes de repetir.',
      );
  });
export function validEmail(email: string, register = false) {
  const address = email.trim();
  if (
    email.length > 191 ||
    !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(address)
  )
    return false;
  if (!register) return true;
  const [local, domain] = address.split('@');
  return (
    local.length <= 64 &&
    !local.startsWith('.') &&
    !local.endsWith('.') &&
    !local.includes('..') &&
    domain
      .split('.')
      .every(
        (label) =>
          label.length > 0 &&
          label.length <= 63 &&
          !label.startsWith('-') &&
          !label.endsWith('-'),
      )
  );
}
