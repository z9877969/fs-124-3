import swaggerJsdoc from 'swagger-jsdoc';
import j2s from 'joi-to-swagger';

import { registerUserSchema } from './validations/auth/registerValidation.js';
import { loginValidation } from './validations/auth/loginValidation.js';
import { refreshValidation } from './validations/auth/refreshValidation.js';
import { createStorySchema } from './validations/articlies/addStoryValidation.js';
import { addSavedStoryValidation } from './validations/savedStories/addSavedStoryValidation.js';
import { updatePersonalDataSchema } from './validations/updatePersonalDataSchema.js';
import { updateThemeSchema } from './validations/updateThemeSchema.js';

const schemas = {
  RegisterBody: j2s(registerUserSchema.body).swagger,
  LoginBody: j2s(loginValidation._schema.body).swagger,
  RefreshBody: j2s(refreshValidation._schema.body).swagger,
  CreateStoryBody: j2s(createStorySchema.body).swagger,
  SavedStoryBody: j2s(addSavedStoryValidation._schema.body).swagger,
  UpdatePersonalDataBody: j2s(updatePersonalDataSchema.body).swagger,
  UpdateThemeBody: j2s(updateThemeSchema.body).swagger,
};

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'project-northwind-backend',
      version: '1.0.0',
      description: 'Backend API for NorthWind travel platform',
    },
    servers: [
      {
        url: process.env.SERVER_URL || 'http://localhost:3000',
        description: 'Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas,
    },
  },
  apis: ['./src/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
