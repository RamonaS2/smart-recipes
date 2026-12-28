import type { RequestHandler } from 'express';
import { HttpError, valid } from '../http';
import { registerUser, loginRequest } from '../services/authService';
function credentials(register: boolean): RequestHandler {
  return async (req, res) => {
    if (register && process.env.REGISTRATION_ENABLED !== 'true')
      throw new HttpError(403, 'Cadastro desativado.');
    const { email, password } = req.body ?? {};
    valid(
      typeof email === 'string' &&
        email.length <= 191 &&
        /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim()),
    );
    valid(
      typeof password === 'string' &&
        password.length >= 12 &&
        password.length <= 128,
    );
    const result = await (register ? registerUser : loginRequest)(
      email.trim().toLowerCase(),
      password,
    );
    res.status(register ? 201 : 200).json(result);
  };
}
export const register = credentials(true);
export const login = credentials(false);
