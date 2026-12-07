import express from 'express';
import {
  getOwnUserProfile,
  createUserProfile,
  updateOwnUserProfile,
  requestAccountDeletion,
} from '../controllers/user.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { userProfileCreateSchema, userProfileUpdateSchema } from '../schema/user.schema.js';

const router = express.Router();

router.get('/profile', authenticateUser, getOwnUserProfile);
router.post(
  '/profile',
  authenticateUser,
  validationMiddleware({ body: userProfileCreateSchema }),
  createUserProfile,
);
router.patch(
  '/profile',
  authenticateUser,
  validationMiddleware({ body: userProfileUpdateSchema }),
  updateOwnUserProfile,
);
router.post('/deletion-request', authenticateUser, requestAccountDeletion);

export default router;
