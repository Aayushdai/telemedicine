import express from 'express';
import {
  getProfile,
  getAllPatientProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  createAppointment,
  getAppointment,
} from '../controllers/patient.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import {
  patientProfileCreateSchema,
  patientProfileIdSchema,
  patientProfileListQuerySchema,
  patientProfileUpdateSchema,
} from '../schema/patient.schema.js';
import { appointmentCreateSchema } from '../schema/appointment.schema.js';

const router = express.Router();

router.get('/myprofile', authenticateUser, getProfile);
router.post(
  '/',
  authenticateUser,
  validationMiddleware({ body: patientProfileCreateSchema }),
  createProfile,
);
router.put(
  '/:id',
  authenticateUser,
  validationMiddleware({ params: patientProfileIdSchema, body: patientProfileUpdateSchema }),
  updateProfile,
);
router.delete(
  '/:id',
  authenticateUser,
  validationMiddleware({ params: patientProfileIdSchema }),
  deleteProfile,
);
router.get(
  '/',
  validationMiddleware({ query: patientProfileListQuerySchema }),
  getAllPatientProfiles,
);
router.post(
  '/appointments',
  authenticateUser,
  validationMiddleware({ body: appointmentCreateSchema }),
  createAppointment,
);
router.get('/appointments', authenticateUser, getAppointment);

export default router;
