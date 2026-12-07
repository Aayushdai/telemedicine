import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import {
  appointmentCreateSchema,
  appointmentListQuerySchema,
} from '../schema/appointment.schema.js';

import {
  createnewAppointment,
  getAppointmentsByUserIdController,
} from '../controllers/appointment.controller.js';

const router = express.Router();

router.post(
  '/appointments',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ body: appointmentCreateSchema }),
  createnewAppointment,
);
router.get(
  '/appointments',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ query: appointmentListQuerySchema }),
  getAppointmentsByUserIdController,
);

export default router;
