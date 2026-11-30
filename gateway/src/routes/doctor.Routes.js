import express from 'express';
import { applyDoctorRole, getDoctorApplicationHistory } from '../controllers/doctor.Controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import validationMiddleware from '../middlewares/validation.middleware.js';

import { doctorRoleSchema, doctorApplicationHistorySchema } from '../schema/doctor.schema.js';

const routes = express.Router();

routes.post(
  '/applyRole',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware(doctorRoleSchema, 'body'),
  applyDoctorRole,
);
routes.get(
  '/roleApplicationHistory',
  authenticateUser,
  validationMiddleware(doctorApplicationHistorySchema, 'query'),
  getDoctorApplicationHistory,
);

export default routes;
