import {
  createDoctorPackage as createDoctorPackageService,
  deactivateDoctorPackage as deactivateDoctorPackageService,
  getApprovedDoctorPackages as getApprovedDoctorPackagesService,
  getDoctorPackageById as getDoctorPackageByIdService,
  getDoctorPackages as getDoctorPackagesService,
  getMyDoctorPackage as getMyDoctorPackageService,
  getPackageReviews as getPackageReviewsService,
  reviewDoctorPackage as reviewDoctorPackageService,
  updateDoctorPackage as updateDoctorPackageService,
} from '../services/doctor-package.service.js';
import {
  createPackageReview as createPackageReviewService,
  deletePackageReview as deletePackageReviewService,
  updatePackageReview as updatePackageReviewService,
} from '../services/user.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

const parseUserReviewData = (response) =>
  typeof response.data === 'string' ? JSON.parse(response.data) : response.data;

export const createDoctorPackage = async (req, res, next) => {
  try {
    const response = await createDoctorPackageService({
      ...req.body,
      user_id: Number(req.user.userId),
    });
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getMyDoctorPackage = async (req, res, next) => {
  try {
    const response = await getMyDoctorPackageService(Number(req.user.userId), req.query);
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getDoctorPackageById = async (req, res, next) => {
  try {
    const response = await getDoctorPackageByIdService({
      package_id: req.params.packageId,
    });
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getPackageReviews = async (req, res, next) => {
  try {
    const response = await getPackageReviewsService({
      package_id: req.params.packageId,
      offset: req.query.offset,
      limit: req.query.limit,
    });
    return sucessResponse(
      res,
      response.status,
      response.message,
      response.data,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateDoctorPackage = async (req, res, next) => {
  try {
    const response = await updateDoctorPackageService({
      ...req.body,
      user_id: Number(req.user.userId),
    });
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deactivateDoctorPackage = async (req, res, next) => {
  try {
    const response = await deactivateDoctorPackageService(Number(req.user.userId));
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getDoctorPackages = async (req, res, next) => {
  try {
    const response = await getDoctorPackagesService(req.query);
    return sucessResponse(
      res,
      response.status,
      response.message,
      response.data,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const reviewDoctorPackage = async (req, res, next) => {
  try {
    const response = await reviewDoctorPackageService({
      package_id: req.params.packageId,
      status: req.body.status,
      rejection_reason: req.body.rejection_reason ?? '',
    });
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getApprovedDoctorPackages = async (req, res, next) => {
  try {
    const response = await getApprovedDoctorPackagesService(req.query);
    return sucessResponse(
      res,
      response.status,
      response.message,
      response.data,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const createPackageReview = async (req, res, next) => {
  try {
    const response = await createPackageReviewService({
      user_id: Number(req.user.userId),
      package_id: Number(req.params.packageId),
      appointment_id: req.body.appointment_id,
      rating: req.body.rating,
      review: req.body.review,
    });
    return sucessResponse(res, response.status, response.message, parseUserReviewData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updatePackageReview = async (req, res, next) => {
  try {
    const response = await updatePackageReviewService({
      user_id: Number(req.user.userId),
      review_id: Number(req.params.reviewId),
      rating: req.body.rating,
      review: req.body.review,
    });
    return sucessResponse(res, response.status, response.message, parseUserReviewData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deletePackageReview = async (req, res, next) => {
  try {
    const response = await deletePackageReviewService({
      user_id: Number(req.user.userId),
      review_id: Number(req.params.reviewId),
    });
    return sucessResponse(res, response.status, response.message, parseUserReviewData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};
