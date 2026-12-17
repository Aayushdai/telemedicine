import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import logger from '../../../../shared/utils/logger.js';

import { toReviewDTO } from '../utils/doctorDto.js';
import { getDoctorPackageById as getDoctorPackageByIdRecord } from '../repositories/doctor.packages.js';

import {
  createPackageReviewRecord,
  deletePackageReviewRecord,
  getPackagesReviewSummaryBatch,
  getPackageReviewsWithSummary,
  updatePackageReviewRecord,
} from '../repositories/package-review.repo.js';

const validateReviewInput = ({ rating, review }) => {
  const parsedRating = Number(rating);

  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new AppError(3, 'Rating must be an integer between 1 and 5');
  }

  if (typeof review !== 'string' || !review.trim()) {
    throw new AppError(3, 'Review text is required');
  }

  return {
    rating: parsedRating,
    review: review.trim(),
  };
};

const validatePagination = ({ offset = 0, limit = 10 } = {}) => {
  const parsedOffset = Number(offset) || 0;
  const parsedLimit = Number(limit) || 10;

  if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
    throw new AppError(3, 'Invalid review pagination offset');
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new AppError(3, 'Review pagination limit must be between 1 and 100');
  }

  return { offset: parsedOffset, limit: parsedLimit };
};

export const createPackageReview = async ({
  package_id,
  appointment_id,
  patient_id,
  rating,
  review,
}) => {
  const validated = validateReviewInput({ rating, review });

  const created = await createPackageReviewRecord({
    package_id: Number(package_id),
    appointment_id: Number(appointment_id),
    patient_id: Number(patient_id),
    ...validated,
  });

  logger.info('Package review created successfully', {
    reviewId: created.id,
    packageId: Number(package_id),
    patientId: Number(patient_id),
    rating: validated.rating,
  });

  return toReviewDTO(created);
};

export const updatePackageReview = async ({ review_id, patient_id, rating, review }) => {
  const validated = validateReviewInput({ rating, review });

  const updated = await updatePackageReviewRecord({
    review_id: Number(review_id),
    patient_id: Number(patient_id),
    ...validated,
  });

  logger.info('Package review updated successfully', {
    reviewId: Number(review_id),
    patientId: Number(patient_id),
    rating: validated.rating,
  });

  return toReviewDTO(updated);
};

export const deletePackageReview = async ({ review_id, patient_id }) => {
  const result = await deletePackageReviewRecord({
    review_id: Number(review_id),
    patient_id: Number(patient_id),
  });

  logger.info('Package review deleted', {
    reviewId: Number(review_id),
    patientId: Number(patient_id),
  });

  return result;
};

export const getPackageReviewSection = async ({ package_id, offset = 0, limit = 10 }) => {
  const doctorPackage = await getDoctorPackageByIdRecord(Number(package_id));

  if (!doctorPackage) {
    throw new AppError(5, 'Doctor package not found');
  }

  const pagination = validatePagination({ offset, limit });

  const { average, total_reviews, count, rows } = await getPackageReviewsWithSummary(
    doctorPackage.id,
    pagination,
  );

  logger.info('Package reviews retrieved successfully', {
    packageId: doctorPackage.id,
    reviewCount: rows.length,
    totalReviews: total_reviews,
  });

  return {
    data: {
      average,
      total_reviews,
      reviews: rows.map(toReviewDTO),
    },
    pagination: createPagination(count, rows, pagination.limit, pagination.offset),
  };
};

export const getReviewSummaryByPackageIds = async (packageIds) => {
  const result = await getPackagesReviewSummaryBatch(packageIds);

  logger.info('Package review summaries retrieved', {
    packageCount: packageIds.length,
  });

  return result;
};
