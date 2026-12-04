import express from 'express';
import {
  createDoctorPackage,
  deactivateDoctorPackage,
  getApprovedDoctorPackages,
  getDoctorPackages,
  getMyDoctorPackage,
  reviewDoctorPackage,
  updateDoctorPackage,
} from '../controllers/doctor-package.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import {
  adminDoctorPackageListQuerySchema,
  doctorPackageBodySchema,
  doctorPackageListQuerySchema,
  doctorPackageReviewBodySchema,
  doctorPackageReviewParamsSchema,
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
router.get(
  '/admin',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({ query: adminDoctorPackageListQuerySchema }),
  getDoctorPackages,
);
router.patch(
  '/admin/:packageId/review',
  authenticateUser,
  authorizeRoles('ADMIN'),
  validationMiddleware({
    params: doctorPackageReviewParamsSchema,
    body: doctorPackageReviewBodySchema,
  }),
  reviewDoctorPackage,
);

export default router;
