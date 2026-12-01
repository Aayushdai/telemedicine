import express from 'express';

import {
  getAllUsers,
  updateUserProfile,
  updateUserStatus,
  updatedDoctorApplication,
} from '../controllers/admin.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { doctorApplicationIdSchema } from '../schema/admin.schema.js';
import validationMiddleware from '../middlewares/validation.middleware.js';

const router = express.Router();

router.get('/users', authenticateUser, authorizeRoles('ADMIN'), getAllUsers);
router.put('/users/:id', authenticateUser, authorizeRoles('ADMIN'), updateUserProfile);
router.patch('/users/:id/status', authenticateUser, authorizeRoles('ADMIN'), updateUserStatus);
router.patch(
  '/doctorRoleApplication/:applicationId/:action',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware(doctorApplicationIdSchema, 'params'),
  updatedDoctorApplication,
);

export default router;
