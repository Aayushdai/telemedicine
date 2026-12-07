import express from 'express';

import {
  getAllUsers,
  getUserProfile,
  updateUserStatus,
  getAccountDeletionRequests,
  reviewAccountDeletion,
} from '../controllers/user.controller.js';
import {
  getAllDoctorApplications,
  getDoctorApplication,
  UpdateReviewedApplicaion,
} from '../controllers/doctor.Controller.js';
import {
  getDoctorPackages,
  reviewDoctorPackage,
} from '../controllers/doctor-package.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

import {
  userListQuerySchema,
  userStatusUpdateSchema,
  userIdSchema,
  accountDeletionRequestsQuerySchema,
  accountDeletionRequestIdSchema,
  reviewAccountDeletionSchema,
} from '../schema/user.schema.js';
import {
  doctorApplicationBodySchema,
  doctorApplicationIdSchema,
  doctorApplicationListQuerySchema,
} from '../schema/doctor.schema.js';
import {
  adminDoctorPackageListQuerySchema,
  doctorPackageReviewBodySchema,
  doctorPackageReviewParamsSchema,
} from '../schema/doctor-package.schema.js';

import validationMiddleware from '../validations/validation.middleware.js';

const router = express.Router();

// Users
router.get(
  '/users',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: userListQuerySchema }),
  getAllUsers,
);

router.get(
  '/users/:id',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: userIdSchema }),
  getUserProfile,
);

router.patch(
  '/users/:id/status',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: userIdSchema, body: userStatusUpdateSchema }),
  updateUserStatus,
);

router.get(
  '/user-deletion-requests',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: accountDeletionRequestsQuerySchema }),
  getAccountDeletionRequests,
);

router.patch(
  '/user-deletion-requests/:requestId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({
    params: accountDeletionRequestIdSchema,
    body: reviewAccountDeletionSchema,
  }),
  reviewAccountDeletion,
);

router.get(
  '/doctorRoleApplication',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: doctorApplicationListQuerySchema }),
  getAllDoctorApplications,
);

router.get(
  '/doctorRoleApplication/:applicationId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: doctorApplicationIdSchema }),
  getDoctorApplication,
);

router.patch(
  '/doctorRoleApplication/:applicationId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: doctorApplicationIdSchema, body: doctorApplicationBodySchema }),
  UpdateReviewedApplicaion,
);

router.get(
  '/doctor-packages',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: adminDoctorPackageListQuerySchema }),
  getDoctorPackages,
);

router.patch(
  '/doctor-packages/:packageId/review',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({
    params: doctorPackageReviewParamsSchema,
    body: doctorPackageReviewBodySchema,
  }),
  reviewDoctorPackage,
);

export default router;
