import express from 'express';

import {
  getAllUsers,
  updateUserProfile,
  updateUserStatus,
} from '../controllers/admin.controller.js';

import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

const router = express.Router();

router.get('/users', authenticateUser, authorizeRoles('ADMIN'), getAllUsers);
router.put('/users/:id', authenticateUser, authorizeRoles('ADMIN'), updateUserProfile);
router.patch('/users/:id/status', authenticateUser, authorizeRoles('ADMIN'), updateUserStatus);

export default router;
