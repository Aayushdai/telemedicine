import express from 'express';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import {
  availabilityIdSchema,
  createAvailabilitySchema,
  getAvailabilityQuerySchema,
} from '../schema/availability.schema.js';

import {
  createAvailabilityController,
  deleteAvailabilityController,
  getPackageAvailabilityController,
  updateAvailabilityController,
} from '../controllers/availability.controller.js';

const router = express.Router();

router.post(
  '/create',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ body: createAvailabilitySchema }),
  createAvailabilityController,
);

router.delete(
  '/mine/delete/:availabilityId',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ params: availabilityIdSchema }),
  deleteAvailabilityController,
);
router.patch(
  '/mine/update/:availabilityId',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ params: availabilityIdSchema, body: createAvailabilitySchema }),
  updateAvailabilityController,
);
router.get(
  '/',
  authenticateUser,
  validationMiddleware({ query: getAvailabilityQuerySchema }),
  getPackageAvailabilityController,
);

export default router;
