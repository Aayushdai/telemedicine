import express from 'express';
import { refreshToken, login, register, logout } from '../controllers/auth.controller.js';
import validationMiddleware from '../validations/validation.middleware.js';
import { loginSchema, registerSchema } from '../schema/auth.schema.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/refresh-token', refreshToken);
router.post('/login', validationMiddleware({ body: loginSchema }), login);
router.post('/register', validationMiddleware({ body: registerSchema }), register);

router.post('/logout', authenticateUser, logout);

export default router;
