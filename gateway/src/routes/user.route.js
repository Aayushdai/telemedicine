import express from 'express';
import {
  getOwnUserProfile,
  createUserProfile,
  updateOwnUserProfile,
  requestAccountDeletion,
  selectappointment,
} from '../controllers/user.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { userProfileCreateSchema, userProfileUpdateSchema } from '../schema/user.schema.js';
import { appointmentCreateSchema } from '../schema/appointment.schema.js';

const router = express.Router();

router.get('/profile', authenticateUser, getOwnUserProfile);
router.post(
  '/profile',
  authenticateUser,
  validationMiddleware({ body: userProfileCreateSchema }),
  createUserProfile,
);
router.patch(
  '/profile',
  authenticateUser,
  validationMiddleware({ body: userProfileUpdateSchema }),
  updateOwnUserProfile,
);
router.post('/deletion-request', authenticateUser, requestAccountDeletion);

// Patient books an appointment slot
router.post(
  '/appointments',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ body: appointmentCreateSchema }),
  selectappointment,
);

export default router;
