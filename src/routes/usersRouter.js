import { Router } from 'express';
import { celebrate } from 'celebrate';

import { authenticate } from '../middleware/authenticate.js';
import { savedStories, users } from '../controllers/index.js';
import {
  savedStories as savedStoriesValidation,
  users as usersValidation,
} from '../validations/index.js';

const usersRouter = Router();

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Отримати дані поточного користувача
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Дані користувача
 *       401:
 *         description: Unauthorized
 */
usersRouter.get('/me', authenticate, users.getMe);

/**
 * @swagger
 * /api/users/travellers/top:
 *   get:
 *     tags: [Users]
 *     summary: Отримати список топ мандрівників
 *     responses:
 *       200:
 *         description: Список топ мандрівників
 */
usersRouter.get('/travellers/top', users.getTopTravellers);

/**
 * @swagger
 * /api/users/travellers:
 *   get:
 *     tags: [Users]
 *     summary: Отримати список мандрівників
 *     responses:
 *       200:
 *         description: Список мандрівників
 */
usersRouter.get('/travellers', users.getTravellers);

/**
 * @swagger
 * /api/users/travellers/{travellerId}:
 *   get:
 *     tags: [Users]
 *     summary: Отримати мандрівника за ідентифікатором
 *     parameters:
 *       - in: path
 *         name: travellerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId мандрівника
 *     responses:
 *       200:
 *         description: Мандрівника знайдено
 *       400:
 *         description: Validation error
 *       404:
 *         description: Traveller not found
 */
usersRouter.get(
  '/travellers/:travellerId',
  celebrate(usersValidation.travellerIdParamSchema),
  users.getTravellerById,
);

/**
 * @swagger
 * /api/users/saved-stories:
 *   post:
 *     tags: [Users]
 *     summary: Додати історію у збережені
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SavedStoryBody'
 *     responses:
 *       201:
 *         description: Історію додано у збережені
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
usersRouter.post(
  '/saved-stories',
  authenticate,
  savedStoriesValidation.addSavedStoryValidation,
  savedStories.addSavedStoryController,
);

/**
 * @swagger
 * /api/users/saved-stories/{storyId}:
 *   delete:
 *     tags: [Users]
 *     summary: Видалити історію зі збережених
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId історії
 *     responses:
 *       200:
 *         description: Історію видалено зі збережених
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
usersRouter.delete(
  '/saved-stories/:storyId',
  authenticate,
  savedStoriesValidation.savedStoryParamsValidation,
  savedStories.removeSavedStoryController,
);

/**
 * @swagger
 * /api/users/saved-stories:
 *   get:
 *     tags: [Users]
 *     summary: Отримати список збережених історій
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список збережених історій
 *       401:
 *         description: Unauthorized
 */
usersRouter.get(
  '/saved-stories',
  authenticate,
  savedStories.getSavedStoriesController,
);

/**
 * @swagger
 * /api/users/saved-stories/{storyId}:
 *   get:
 *     tags: [Users]
 *     summary: Перевірити чи історія збережена
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: storyId
 *         required: true
 *         schema:
 *           type: string
 *         description: ObjectId історії
 *     responses:
 *       200:
 *         description: Статус збереження історії
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
usersRouter.get(
  '/saved-stories/:storyId',
  authenticate,
  savedStoriesValidation.savedStoryParamsValidation,
  savedStories.checkSavedStoryController,
);

/**
 * @swagger
 * /api/users/me/personal:
 *   patch:
 *     tags: [Users]
 *     summary: Оновити особисті дані поточного користувача
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdatePersonalDataBody'
 *     responses:
 *       200:
 *         description: Дані оновлено
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
usersRouter.patch(
  '/me/personal',
  authenticate,
  celebrate(usersValidation.updatePersonalDataSchema),
  users.updatePersonalData,
);

/**
 * @swagger
 * /api/users/me/theme:
 *   patch:
 *     tags: [Users]
 *     summary: Оновити тему інтерфейсу поточного користувача
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateThemeBody'
 *     responses:
 *       200:
 *         description: Тему оновлено
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
usersRouter.patch(
  '/me/theme',
  authenticate,
  celebrate(usersValidation.updateThemeSchema),
  users.updateTheme,
);

export default usersRouter;
