import { Router } from 'express';
import { celebrate } from 'celebrate';

import { stories } from '../controllers/index.js';
import { stories as storiesValidation } from '../validations/index.js';

import { upload } from '../middleware/multer.js';
import { authenticate } from '../middleware/authenticate.js';

const storiesRouter = Router();

/**
 * @swagger
 * /api/stories/popular:
 *   get:
 *     tags: [Stories]
 *     summary: Отримати список популярних історій
 *     responses:
 *       200:
 *         description: Список популярних історій
 */
storiesRouter.get('/popular', stories.getPopularStories);

/**
 * @swagger
 * /api/stories/recommended:
 *   get:
 *     tags: [Stories]
 *     summary: Отримати список рекомендованих історій
 *     responses:
 *       200:
 *         description: Список рекомендованих історій
 */
storiesRouter.get('/recommended', stories.getRecommendedStories);

/**
 * @swagger
 * /api/stories:
 *   get:
 *     tags: [Stories]
 *     summary: Отримати список історій з пагінацією
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Номер сторінки
 *       - in: query
 *         name: perPage
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 20
 *           default: 10
 *         description: Кількість елементів на сторінці
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: ObjectId автора для фільтрації
 *     responses:
 *       200:
 *         description: Список історій
 *       400:
 *         description: Validation error
 */
storiesRouter.get(
  '/',
  celebrate(storiesValidation.getAllStoriesSchema),
  stories.getAllStories,
);

/**
 * @swagger
 * /api/stories/{storyId}:
 *   get:
 *     tags: [Stories]
 *     summary: Отримати історію за ідентифікатором
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId історії
 *     responses:
 *       200:
 *         description: Історія знайдена
 *       400:
 *         description: Validation error
 *       404:
 *         description: Story not found
 */
storiesRouter.get(
  '/:storyId',
  celebrate(storiesValidation.storyIdParamSchema),
  stories.getStoryById,
);

/**
 * @swagger
 * /api/stories:
 *   post:
 *     tags: [Stories]
 *     summary: Додати нову історію
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, category, article, img]
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 40
 *                 description: Назва історії. Min length — 2, max length — 40. Обов'язкове.
 *               category:
 *                 type: string
 *                 description: ObjectId категорії. Обов'язкове.
 *               article:
 *                 type: string
 *                 minLength: 12
 *                 maxLength: 3000
 *                 description: Текст статті. Min length — 12, max length — 3000. Обов'язкове.
 *               img:
 *                 type: string
 *                 format: binary
 *                 description: Зображення історії (макс. 1MB). Обов'язкове.
 *     responses:
 *       201:
 *         description: Історію створено
 *       400:
 *         description: Validation error / No file
 *       401:
 *         description: Unauthorized
 */
storiesRouter.post(
  '/',
  authenticate,
  upload.single('img'),
  celebrate(storiesValidation.createStorySchema, { abortEarly: false }),
  stories.addStory,
);

export default storiesRouter;
