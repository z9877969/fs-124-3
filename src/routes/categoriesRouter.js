import { Router } from 'express';
import { categories as ctrl } from '../controllers/index.js';

const categoriesRouter = Router();

/**
 * @swagger
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Отримати список усіх категорій
 *     responses:
 *       200:
 *         description: Список категорій
 */
categoriesRouter.get('/', ctrl.getCategories);

export default categoriesRouter;
