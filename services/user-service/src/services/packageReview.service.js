import { AppError } from '../../../../shared/utils/AppError.js';
import { Appointment, UserProfile } from '../models/index.js';
import {
  createPackageReviewInDoctorService,
  deletePackageReviewInDoctorService,
  updatePackageReviewInDoctorService,
} from '../grpc/clients/doctor.client.js';

const getPatientProfileId = async (userId) => {
  const patientProfile = await UserProfile.findOne({
    where: { user_id: Number(userId) },
    attributes: ['id'],
  });

  if (!patientProfile) {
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
  const patientId = await getPatientProfileId(user_id);

  const appointment = await Appointment.findByPk(Number(appointment_id));
  if (!appointment) {
    throw new AppError(5, 'Appointment not found');
  }

  if (Number(appointment.patient_id) !== Number(patientId)) {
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
  return formatUserReviewResponse(response);
};

export const updatePackageReview = async ({ user_id, review_id, rating, review }) => {
  const patientId = await getPatientProfileId(user_id);

  const response = await updatePackageReviewInDoctorService({
    review_id: Number(review_id),
    patient_id: Number(patientId),
    rating: Number(rating),
    review,
  });
  return formatUserReviewResponse(response);
};

export const deletePackageReview = async ({ user_id, review_id }) => {
  const patientId = await getPatientProfileId(user_id);

  const response = await deletePackageReviewInDoctorService({
    review_id: Number(review_id),
    patient_id: Number(patientId),
  });
  return formatUserReviewResponse(response);
};
