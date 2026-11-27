import express from 'express';
import { applyDoctorRole } from '../controllers/doctor.Controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../middlewares/validation.middleware.js';

import { doctorRoleSchema } from '../schema/doctor.schema.js';

const routes = express.Router();

routes.post(
  '/applyRole',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware(doctorRoleSchema),
  applyDoctorRole,
);
//routes.get('/roleHistroy');

export default routes;
