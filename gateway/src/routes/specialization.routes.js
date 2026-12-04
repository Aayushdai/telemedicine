import express from 'express';
import {
  getSpecializations,
  addSpecialization,
  updateSpecialization,
  deleteSpecialization,
} from '../controllers/specialization.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import {
  specializationIdSchema,
  specializationListQuerySchema,
  addSpecializationBodySchema,
  updateSpecializationBodySchema,
} from '../schema/specialization.schema.js';
import validationMiddleware from '../validations/validation.middleware.js';

const router = express.Router();

router.get(
  '/',
  authenticateUser,
  validationMiddleware({ query: specializationListQuerySchema }),
  getSpecializations,
);
router.post(
  '/',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ body: addSpecializationBodySchema }),
  addSpecialization,
);
router.patch(
  '/:id',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({
    params: specializationIdSchema,
    body: updateSpecializationBodySchema,
  }),
  updateSpecialization,
);
router.delete(
  '/:id',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ params: specializationIdSchema }),
  deleteSpecialization,
);

export default router;
