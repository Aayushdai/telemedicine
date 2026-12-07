import express from 'express';

import {
  getAllUsers,
  getUserProfile,
  getAllDoctorApplications,
  getDoctorApplication,
  updateUserProfile,
  updateUserStatus,
  UpdateReviewedApplicaion,
} from '../controllers/admin.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

import {
  doctorApplicationIdSchema,
  doctorApplicationBodySchema,
  adminUsersListQuerySchema,
  adminDoctorApplicationListQuerySchema,
  updateUserBodySchema,
  updateUserStatusBodySchema,
  userIdSchema,
} from '../schema/admin.schema.js';

import validationMiddleware from '../validations/validation.middleware.js';

const router = express.Router();

// Users
router.get(
  '/users',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: adminUsersListQuerySchema }),
  getAllUsers,
);

router.get(
  '/users/:id',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: userIdSchema }),
  getUserProfile,
);

router.put(
  '/users/:id',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: userIdSchema, body: updateUserBodySchema }),
  updateUserProfile,
);

router.patch(
  '/users/:id/status',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: userIdSchema, body: updateUserStatusBodySchema }),
  updateUserStatus,
);

// Doctor Applications
router.get(
  '/doctorRoleApplication',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: adminDoctorApplicationListQuerySchema }),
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

export default router;
