import express from 'express';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { z } from 'zod';
// import {
//   appointmentCreateSchema,
//   appointmentListQuerySchema,
// } from '../schema/appointment.schema.js';

import {
  getDoctorAppointmentsController,
  updateAppointmentStatusController,
} from '../controllers/appointment.controller.js';

const router = express.Router();

// router.post(
//   '/appointments',
//   authenticateUser,
//   authorizeRoles('PATIENT'),
//   validationMiddleware({ body: appointmentCreateSchema }),
//   createnewAppointment,
// );
// router.get(
//   '/appointments',
//   authenticateUser,
//   authorizeRoles('PATIENT'),
//   validationMiddleware({ query: appointmentListQuerySchema }),
//   getAppointmentsByUserIdController,
// );

router.get(
  '/doctor/appointments',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  getDoctorAppointmentsController,
);

router.put(
  '/doctor/appointments/:id/status',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({
    body: z.object({
      status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED', 'NO_SHOW']),
    }),
  }),
  updateAppointmentStatusController,
);

export default router;
