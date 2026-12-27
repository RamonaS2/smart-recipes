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
  authenticate('/login/register', email, password);
