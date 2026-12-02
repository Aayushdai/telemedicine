import express from 'express';
import {
  //refreshToken,
  login,
  //deleteAccount,
  //getAllUsersProfile,
  //updateProfile,
  register,
  //getProfile,
  //logout,
} from '../controllers/auth.controller.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { loginSchema, registerSchema } from '../schema/auth.schema.js';
//import { authenticateUser } from '../middleware/auth.middleware.js';
//import { authorizeRoles } from '../middleware/authorize.middleware.js';
const router = express.Router();

//router.post('/refresh-token', refreshToken);
router.post('/login', validationMiddleware({ body: loginSchema }), login);
router.post('/register', validationMiddleware({ body: registerSchema }), register);
//router.get('/profile', authenticateUser, getProfile);
//router.get('/allusers', authenticateUser, authorizeRoles('ADMIN'), getAllUsersProfile);
//router.put('/profile', authenticateUser, updateProfile);
//router.delete('/profile', authenticateUser, deleteAccount);

//router.post('/logout', authenticateUser, logout);

export default router;
