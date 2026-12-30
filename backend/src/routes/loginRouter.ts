import { limit } from '../http';
import { Router } from 'express';
import * as authController from '../controllers/authController';

const loginRouter = Router();

loginRouter.post('/', authController.login);
loginRouter.post('/register', limit(12, 16), authController.register);

export default loginRouter;
