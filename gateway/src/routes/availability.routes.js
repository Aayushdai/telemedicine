import express from 'express';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { createAvailabilitySchema } from '../schema/availability.schema.js';

import { createAvailabilityController } from '../controllers/availability.controller.js';

const router = express.Router();

router.post(
  '/create',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ body: createAvailabilitySchema }),
  createAvailabilityController,
);

export default router;
