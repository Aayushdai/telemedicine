import express from 'express';
import {
  createDoctorPackage,
  deactivateDoctorPackage,
  getApprovedDoctorPackages,
  getMyDoctorPackage,
  updateDoctorPackage,
} from '../controllers/doctor-package.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import {
  doctorPackageBodySchema,
  doctorPackageListQuerySchema,
} from '../schema/doctor-package.schema.js';
import validationMiddleware from '../validations/validation.middleware.js';

const router = express.Router();

router.get(
  '/',
  validationMiddleware({ query: doctorPackageListQuerySchema }),
  getApprovedDoctorPackages,
);
router.post(
  '/',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ body: doctorPackageBodySchema }),
  createDoctorPackage,
);
router.get('/mine', authenticateUser, authorizeRoles('DOCTOR'), getMyDoctorPackage);
router.put(
  '/mine',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  validationMiddleware({ body: doctorPackageBodySchema }),
  updateDoctorPackage,
);
router.patch(
  '/mine/deactivate',
  authenticateUser,
  authorizeRoles('DOCTOR'),
  deactivateDoctorPackage,
);
export default router;
