import express from 'express';
import {
  applyDoctorRole,
  getDoctorApplicationHistory,
  doctorApplicationCancel,
  checkKycStatus,
  doctorProfile,
  getAllDoctorApplications,
  getDoctorApplication,
  UpdateReviewedApplicaion,
} from '../controllers/doctor.Controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';

import {
  doctorRoleSchema,
  doctorApplicationHistorySchema,
  doctorApplicationListQuerySchema,
  doctorApplicationCancelSchema,
  doctorApplicationIdSchema,
  doctorApplicationBodySchema,
} from '../schema/doctor.schema.js';

const routes = express.Router();

routes.post(
  '/applyRole',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ body: doctorRoleSchema }),
  applyDoctorRole,
);
routes.get(
  '/roleApplicationHistory',
  authenticateUser,
  validationMiddleware({ query: doctorApplicationHistorySchema }),
  getDoctorApplicationHistory,
);
routes.patch(
  '/application/:applicationId/cancel',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ params: doctorApplicationCancelSchema }),
  doctorApplicationCancel,
);
routes.get('/kyc-status', authenticateUser, checkKycStatus);
routes.get('/profile', authenticateUser, authorizeRoles('DOCTOR'), doctorProfile);

routes.get(
  '/doctorRoleApplication',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: doctorApplicationListQuerySchema }),
  getAllDoctorApplications,
);
routes.get(
  '/doctorRoleApplication/:applicationId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: doctorApplicationIdSchema }),
  getDoctorApplication,
);
routes.patch(
  '/doctorRoleApplication/:applicationId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: doctorApplicationIdSchema, body: doctorApplicationBodySchema }),
  UpdateReviewedApplicaion,
);

export default routes;
