import { Router } from 'express';
import * as doneController from '../controllers/doneController';

const router = Router();

router.get('/', doneController.getDoneRecipes);

router.post('/', doneController.addDoneRecipe);

export default router;
