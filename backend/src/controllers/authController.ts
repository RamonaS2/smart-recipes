import type { RequestHandler } from 'express';
import { registrationEnabled } from '../opening';
import { HttpError, valid } from '../http';
import { registerUser, loginRequest } from '../services/authService';
function credentials(register: boolean): RequestHandler {
  return async (req, res) => {
    if (register && !registrationEnabled())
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
    valid(Object.keys(req.body).length === 2);
    const address = email.trim().toLowerCase();
    if (register) {
      const [local, domain] = address.split('@');
      if (
        local.length > 64 ||
        local.startsWith('.') ||
        local.endsWith('.') ||
        local.includes('..') ||
        domain
          .split('.')
          .some(
            (label) =>
              !label ||
              label.length > 63 ||
              label.startsWith('-') ||
              label.endsWith('-'),
          )
      )
        throw new HttpError(400, 'Informe um e-mail válido.');
      await registerUser(address, password);
      res
        .status(202)
        .json({
          message:
            'Se o endereço estiver disponível, sua conta foi criada. Entre com sua senha.',
        });
      return;
    }
    res.json(await loginRequest(address, password));
  };
}
export const register = credentials(true);
export const login = credentials(false);
