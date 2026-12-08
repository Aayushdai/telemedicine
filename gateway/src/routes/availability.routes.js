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

// router.delete('/mine/delete/:availabilityId', authenticateUser, authorizeRoles('DOCTOR'), deleteAvailabilityController);
// router.patch('/mine/update/:availabilityId', authenticateUser, authorizeRoles('DOCTOR'), updateAvailabilityController);
// router.get('/mine/get/:availabilityId', authenticateUser, authorizeRoles('DOCTOR'), getAvailabilityController);
// router.get('/mine/all', authenticateUser, authorizeRoles('DOCTOR'), getAllAvailabilityController);

export default router;
