import {
  addDoctorRole,
  getDoctorRoleApplications,
  cancelRoleApplication,
} from '../repositories/doctor-application.repository.js';
import { getDoctorProfile } from '../repositories/doctor-profile.repository.js';
import { getUserProfile } from '../grpc/clients/user.client.js';
import { AppError } from '../../../../shared/utils/AppError.js';

export const applyDoctorRole = async (doctorData) => {
  await addDoctorRole(doctorData);
  return;
};

export const getDoctorRoleApplication = async (reqData) => {
  const response = await getDoctorRoleApplications(reqData);
  return response;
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
  const userProfile = getUserProfile(userId);
  return {
    ...userProfile,
    ...doctorProfile.toJSON(),
  };
};
