import express from 'express';

import {
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  updateUserStatus,
} from '../controllers/admin.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

import {
  adminUsersListQuerySchema,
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

export default router;
