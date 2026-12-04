import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import { getUserInfoBatch } from '../grpc/clients/user.client.js';
import {
  createDoctorPackage as createDoctorPackageRecord,
  deactivateDoctorPackage as deactivateDoctorPackageRecord,
  getApprovedDoctorPackages as getApprovedDoctorPackageRecords,
  getDoctorPackage,
  getDoctorPackages as getDoctorPackageRecords,
  getDoctorProfileForUser,
  reviewDoctorPackage as reviewDoctorPackageRecord,
  updateDoctorPackage as updateDoctorPackageRecord,
} from '../repositories/doctor.packages.js';

const addUserInfoToPackages = (doctorPackages, users) => {
  const packageData = doctorPackages.map((doctorPackage) => doctorPackage.toJSON());
  if (packageData.length === 0) {
    return [];
  }

  const usersById = new Map(users.map((user) => [user.user_id, user]));

  return packageData.map(({ doctorProfile: profile, ...doctorPackage }) => {
    const { user_id, ...doctorProfile } = profile;
    const userInfo = usersById.get(user_id);
    if (!userInfo) {
      throw new AppError(5, 'User profile not found for doctor package');
    }

    return {
      ...doctorPackage,
      doctorProfile: {
        ...doctorProfile,
        user_info: {
          full_name: userInfo.full_name,
          gender: userInfo.gender,
        },
      },
    };
  });
};

const getDoctorProfileId = async (userId, errorCode = 9, errorMessage) => {
  const profile = await getDoctorProfileForUser(userId);
  if (!profile) {
    throw new AppError(
      errorCode,
      errorMessage || 'Doctor profile not found. Complete your doctor profile first.',
    );
  }
  return profile.id;
};

export const createDoctorPackage = async (request) => {
  const { user_id, title, description, consultation_type, duration_minutes, consultation_fee } =
    request;
  const doctorProfileId = await getDoctorProfileId(user_id);
  const existingPackage = await getDoctorPackage(doctorProfileId);
  if (existingPackage) {
    throw new AppError(6, 'A package already exists for this doctor. Update the existing package.');
  }

  await createDoctorPackageRecord(doctorProfileId, {
    title,
    description,
    consultation_type,
    duration_minutes,
    consultation_fee,
  });
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  const users = await getUserInfoBatch([doctorPackage.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([doctorPackage], users);
  return packageData;
};

export const getMyDoctorPackage = async (userId) => {
  const doctorProfileId = await getDoctorProfileId(userId, 5, 'Doctor package not found');
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  if (!doctorPackage) {
    throw new AppError(5, 'Doctor package not found');
  }
  const users = await getUserInfoBatch([doctorPackage.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([doctorPackage], users);
  return packageData;
};

export const updateDoctorPackage = async (request) => {
  const { user_id, title, description, consultation_type, duration_minutes, consultation_fee } =
    request;
  const doctorProfileId = await getDoctorProfileId(user_id);
  await updateDoctorPackageRecord(doctorProfileId, {
    title,
    description,
    consultation_type,
    duration_minutes,
    consultation_fee,
  });
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  const users = await getUserInfoBatch([doctorPackage.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([doctorPackage], users);
  return packageData;
};

export const deactivateDoctorPackage = async (userId) => {
  const doctorProfileId = await getDoctorProfileId(userId, 5, 'Doctor package not found');
  await deactivateDoctorPackageRecord(doctorProfileId);
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  const users = await getUserInfoBatch([doctorPackage.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([doctorPackage], users);
  return packageData;
};

export const getDoctorPackages = async (request) => {
  const { count, rows } = await getDoctorPackageRecords(request);
  const userIds = [...new Set(rows.map(({ doctorProfile }) => doctorProfile.user_id))];
  const users = userIds.length > 0 ? await getUserInfoBatch(userIds) : [];
  return {
    data: addUserInfoToPackages(rows, users),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const reviewDoctorPackage = async (request) => {
  const doctorPackage = await reviewDoctorPackageRecord(request);
  const packageWithProfile = await getDoctorPackage(doctorPackage.doctor_profile_id);
  const users = await getUserInfoBatch([packageWithProfile.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([packageWithProfile], users);
  return packageData;
};

export const getApprovedDoctorPackages = async (request) => {
  const { count, rows } = await getApprovedDoctorPackageRecords(request);
  const userIds = [...new Set(rows.map(({ doctorProfile }) => doctorProfile.user_id))];
  const users = userIds.length > 0 ? await getUserInfoBatch(userIds) : [];
  return {
    data: addUserInfoToPackages(rows, users),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};
