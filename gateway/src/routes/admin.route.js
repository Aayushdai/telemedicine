import express from 'express';

import {
  getAllUsers,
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
  updateUserBodySchema,
  updateUserStatusBodySchema,
  userIdSchema,
} from '../schema/admin.schema.js';
import validationMiddleware from '../validations/validation.middleware.js';

const router = express.Router();

router.get(
  '/users',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: adminUsersListQuerySchema }),
  getAllUsers,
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
router.patch(
  '/doctorRoleApplication/:applicationId',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: doctorApplicationIdSchema, body: doctorApplicationBodySchema }),
  UpdateReviewedApplicaion,
);

export default router;
