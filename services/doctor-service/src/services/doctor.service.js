import {
  addDoctorRole,
  getDoctorRoleApplications,
  cancelRoleApplication,
} from '../repositories/doctor-application.repository.js';
import { getDoctorProfile } from '../repositories/doctor-profile.repository.js';
import { getUserProfile } from '../grpc/clients/user.client.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';

export const applyDoctorRole = async (doctorData) => {
  const userProfile = await getUserProfile(doctorData.user_id);
  if (!userProfile.patient) {
    throw new AppError(3, 'Profile Completion is required before applying for a doctor role');
  }
  await addDoctorRole(doctorData);
  return;
};

export const getDoctorRoleApplication = async (reqData) => {
  const { count, rows } = await getDoctorRoleApplications(reqData);
  return {
    data: rows,
    pagination: createPagination(count, rows, reqData.limit, reqData.offset),
  };
};

export const cancelApplication = async (data) => {
  await cancelRoleApplication(data);
  return;
};

export const getDoctorProfiles = async (userId) => {
  const doctorProfile = await getDoctorProfile(userId);
  if (!doctorProfile) {
    throw new AppError(5, 'Doctor Profile Not found');
  }
  const userProfile = await getUserProfile(userId);
  const patient = userProfile.patient;
  return {
    ...patient,
    ...doctorProfile.toJSON(),
  };
};
