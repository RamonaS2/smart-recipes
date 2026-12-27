import express from 'express';
import { checkDatabase } from './database/prismaClient';
import cors from 'cors';
import loginRouter from './routes/loginRouter';
import mealsRouter from './routes/mealsRouter';
import favoriteRouter from './routes/favoriteRouter';
import doneRouter from './routes/doneRouter';

import { authenticate } from './services/authService';
import { HttpError, limit, trustedProxy } from './http';
const origin = process.env.FRONTEND_ORIGIN;
if (
  !origin ||
  new URL(origin).origin !== origin ||
  !/^https?:/.test(origin) ||
  (process.env.NODE_ENV === 'production' && !origin.startsWith('https:'))
)
  throw Error('FRONTEND_ORIGIN inválida');
const app = express();
app.set('trust proxy', trustedProxy(process.env.TRUSTED_PROXY_IP));

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (req.get('Origin') && req.get('Origin') !== origin)
    throw new HttpError(403, 'Origem não permitida.');
  next();
});
app.use(
  cors({
    origin,
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '12kb' }));

app.use('/login', limit(25), loginRouter);
app.use('/meals', limit(100), mealsRouter);
app.use('/favorites', authenticate, favoriteRouter);
app.use('/done-recipes', authenticate, doneRouter);

app.get('/ready', async (_req, res) => {
  try {
    await checkDatabase();
    res.json({ application: 'up', database: 'up' });
  } catch {
    res.status(503).json({ application: 'up', database: 'down' });
  }
});

app.get('/', (req, res) => {
  res.status(200).json({ message: 'SmartCook API ativa.' });
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' });
});
const errors: express.ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (error?.status === 400 || error?.status === 413 || error?.status === 415) {
    res.status(error.status).json({ message: 'Requisição inválida.' });
    return;
  }
  res.status(500).json({ message: 'Falha interna.' });
};
app.use(errors);
export default app;
