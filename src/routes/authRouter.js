import { Router } from 'express';
import { celebrate } from 'celebrate';

import { auth } from '../controllers/index.js';
import { auth as authValidation } from '../validations/index.js';
import { authenticate } from '../middleware/authenticate.js';

const authRouter = Router();

// Public routes

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Реєстрація нового користувача
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterBody'
 *     responses:
 *       201:
 *         description: Користувача успішно зареєстровано
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email in use
 */
authRouter.post(
  '/register',
  celebrate(authValidation.registerUserSchema),
  auth.registerUser,
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Вхід користувача
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginBody'
 *     responses:
 *       200:
 *         description: Успішний вхід, повертає accessToken, refreshToken та дані користувача
 *       400:
 *         description: Validation error
 *       401:
 *         description: Email or password is incorrect
 */
authRouter.post('/login', authValidation.loginValidation, auth.loginController);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Оновлення сесії за допомогою refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshBody'
 *     responses:
 *       200:
 *         description: Сесію успішно оновлено, повертає нові accessToken і refreshToken
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid or missing refresh token
 */
authRouter.post(
  '/refresh',
  authValidation.refreshValidation,
  auth.refreshController,
);

// Private routes

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Вихід користувача (інвалідує refresh token)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Успішний вихід
 *       401:
 *         description: Unauthorized
 */
authRouter.post('/logout', authenticate, auth.logoutController);

export default authRouter;
