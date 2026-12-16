import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { z } from 'zod';

import {
  getDoctorAppointmentsController,
  getPatientAppointmentsController,
} from '../controllers/appointment.controller.js';

const router = express.Router();

// Get doctor's appointments with pagination and filtering
router.get(
  '/doctor/appointments',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({
    query: z.object({
      status: z
        .enum(['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED', 'NO_SHOW'])
        .optional()
        .default('ALL'),
      limit: z.coerce.number().int().positive().max(100).optional().default(10),
      offset: z.coerce.number().int().min(0).optional().default(0),
    }),
  }),
  getDoctorAppointmentsController,
);

// Get patient's appointments with pagination and filtering
router.get(
  '/patient/appointments',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({
    query: z.object({
      status: z
        .enum(['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED', 'NO_SHOW'])
        .optional()
        .default('ALL'),
      limit: z.coerce.number().int().positive().max(100).optional().default(10),
      offset: z.coerce.number().int().min(0).optional().default(0),
    }),
  }),
  getPatientAppointmentsController,
);

export default router;
