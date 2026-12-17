import { AppError } from '../../../../shared/utils/AppError.js';
import { Appointment, UserProfile } from '../models/index.js';
import {
  createPackageReviewInDoctorService,
  deletePackageReviewInDoctorService,
  updatePackageReviewInDoctorService,
} from '../grpc/clients/doctor.client.js';
import logger from '../../../../shared/utils/logger.js';

const getPatientProfileId = async (userId) => {
  const patientProfile = await UserProfile.findOne({
    where: { user_id: Number(userId) },
    attributes: ['id'],
  });

  if (!patientProfile) {
    logger.warn('Patient profile not found while processing package review', {
      userId,
    });

    throw new AppError(5, 'Patient profile not found');
  }

  return patientProfile.id;
};

const formatUserReviewResponse = (response) => ({
  ...response,
  data: typeof response.data === 'string' ? response.data : JSON.stringify(response.data),
});

export const createPackageReview = async ({
  user_id,
  package_id,
  appointment_id,
  rating,
  review,
}) => {
  try {
    const patientId = await getPatientProfileId(user_id);

    const appointment = await Appointment.findByPk(Number(appointment_id));

    if (!appointment) {
      logger.warn('Package review creation failed: appointment not found', {
        appointment_id,
        user_id,
      });

      throw new AppError(5, 'Appointment not found');
    }

    if (Number(appointment.patient_id) !== Number(patientId)) {
      logger.warn('Unauthorized package review attempt', {
        appointment_id,
        user_id,
      });

      throw new AppError(7, 'You are not authorized to review this appointment');
    }

    if (Number(appointment.package_id) !== Number(package_id)) {
      throw new AppError(3, 'Appointment does not belong to this package');
    }

    if (appointment.status !== 'COMPLETED') {
      throw new AppError(7, 'You can only review after the consultation is completed');
    }

    const response = await createPackageReviewInDoctorService({
      package_id: Number(package_id),
      appointment_id: Number(appointment_id),
      patient_id: Number(patientId),
      rating: Number(rating),
      review,
    });

    logger.info('Package review created successfully', {
      appointment_id,
      package_id,
      user_id,
      rating: Number(rating),
    });

    return formatUserReviewResponse(response);
  } catch (error) {
    logger.error('Package review creation failed', {
      user_id,
      package_id,
      appointment_id,
      message: error.message,
    });

    throw error;
  }
};

export const updatePackageReview = async ({ user_id, review_id, rating, review }) => {
  try {
    const patientId = await getPatientProfileId(user_id);

    const response = await updatePackageReviewInDoctorService({
      review_id: Number(review_id),
      patient_id: Number(patientId),
      rating: Number(rating),
      review,
    });

    logger.info('Package review updated successfully', {
      review_id,
      user_id,
      rating: Number(rating),
    });

    return formatUserReviewResponse(response);
  } catch (error) {
    logger.error('Package review update failed', {
      review_id,
      user_id,
      message: error.message,
    });

    throw error;
  }
};

export const deletePackageReview = async ({ user_id, review_id }) => {
  try {
    const patientId = await getPatientProfileId(user_id);

    const response = await deletePackageReviewInDoctorService({
      review_id: Number(review_id),
      patient_id: Number(patientId),
    });

    logger.info('Package review deleted successfully', {
      review_id,
      user_id,
    });

    return formatUserReviewResponse(response);
  } catch (error) {
    logger.error('Package review deletion failed', {
      review_id,
      user_id,
      message: error.message,
    });

    throw error;
  }
};
