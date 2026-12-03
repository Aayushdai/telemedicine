import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

import {
  createnewAppointment,
  getAppointmentsByUserIdController,
} from '../controllers/appointment.controller.js';

const router = express.Router();

router.post('/appointments', authenticateUser, authorizeRoles('PATIENT'), createnewAppointment);
router.get(
  '/appointments',
  authenticateUser,
  authorizeRoles('PATIENT'),
  getAppointmentsByUserIdController,
);

export default router;
