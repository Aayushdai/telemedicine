import express from 'express';
import {
  createDoctorPackage,
  createPackageReview,
  deactivateDoctorPackage,
  deletePackageReview,
  getApprovedDoctorPackages,
  getDoctorPackageById,
  getMyDoctorPackage,
  getPackageReviews,
  updateDoctorPackage,
  updatePackageReview,
} from '../controllers/doctor-package.controller.js';
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import {
  createPackageReviewBodySchema,
  doctorPackageBodySchema,
  doctorPackageListQuerySchema,
  doctorPackageReviewParamsSchema,
  packageReviewIdParamsSchema,
  updatePackageReviewBodySchema,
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
  '/:packageId',
  validationMiddleware({
    params: doctorPackageReviewParamsSchema,
  }),
  getDoctorPackageById,
);

router.get(
  '/:packageId/reviews',
  validationMiddleware({
    params: doctorPackageReviewParamsSchema,
    query: doctorPackageListQuerySchema,
  }),
  getPackageReviews,
);

router.post(
  '/:packageId/reviews',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({
    params: doctorPackageReviewParamsSchema,
    body: createPackageReviewBodySchema,
  }),
  createPackageReview,
);

router.patch(
  '/reviews/:reviewId',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({
    params: packageReviewIdParamsSchema,
    body: updatePackageReviewBodySchema,
  }),
  updatePackageReview,
);

router.delete(
  '/reviews/:reviewId',
  authenticateUser,
  authorizeRoles('PATIENT'),
  validationMiddleware({ params: packageReviewIdParamsSchema }),
  deletePackageReview,
);

export default router;
