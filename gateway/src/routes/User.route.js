import express from 'express';
import {
  //refreshToken,
  //login,
  //deleteAccount,
  //getAllUsersProfile,
  //updateProfile,
  register,
  //getProfile,
  //logout,
} from '../controllers/User.controller.js';
//import { authenticateUser } from '../middleware/auth.middleware.js';
//import { authorizeRoles } from '../middleware/authorize.middleware.js';
const router = express.Router();

//router.post('/refresh-token', refreshToken);
//router.post('/login', login);
router.post('/register', register);
//router.get('/profile', authenticateUser, getProfile);
//router.get('/allusers', authenticateUser, authorizeRoles('ADMIN'), getAllUsersProfile);
//router.put('/profile', authenticateUser, updateProfile);
//router.delete('/profile', authenticateUser, deleteAccount);

//router.post('/logout', authenticateUser, logout);

export default router;
