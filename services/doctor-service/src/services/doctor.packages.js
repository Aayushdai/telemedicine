import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import { getUserInfoBatch } from '../grpc/clients/user.client.js';
import redisClient from '../config/redis.js';
import {
  createDoctorPackage as createDoctorPackageRecord,
  deactivateDoctorPackage as deactivateDoctorPackageRecord,
  getApprovedDoctorPackageById as getApprovedDoctorPackageByIdRecord,
  getApprovedDoctorPackages as getApprovedDoctorPackageRecords,
  getDoctorPackage,
  getDoctorPackages as getDoctorPackageRecords,
  getDoctorProfileForUser,
  reviewDoctorPackage as reviewDoctorPackageRecord,
  updateDoctorPackage as updateDoctorPackageRecord,
} from '../repositories/doctor.packages.js';
import { getReviewSummaryByPackageIds } from './package-review.service.js';
import notificationClient from '../grpc/clients/notification.client.js';

import { invalidatePackageCache } from '../utils/availiability-cache.js';

const sendNotification = (request) =>
  new Promise((resolve, reject) => {
    notificationClient.createNotification(request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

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

const enrichPackagesWithUserAndReviews = async (rows) => {
  if (rows.length === 0) {
    return [];
  }

  const userIds = [...new Set(rows.map(({ doctorProfile }) => doctorProfile.user_id))];
  const packageIds = rows.map((pkg) => pkg.id);
  const [users, reviewSummaryByPackageId] = await Promise.all([
    userIds.length > 0 ? getUserInfoBatch(userIds) : [],
    getReviewSummaryByPackageIds(packageIds),
  ]);

  return addUserInfoToPackages(rows, users).map((pkg) => ({
    ...pkg,
    review: reviewSummaryByPackageId.get(pkg.id) ?? { average: 0, total_reviews: 0 },
  }));
};

export const getMyDoctorPackage = async (request) => {
  const userId = typeof request === 'object' ? request.user_id : request;

  const doctorProfileId = await getDoctorProfileId(userId, 5, 'Doctor package not found');
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  if (!doctorPackage) {
    throw new AppError(5, 'Doctor package not found');
  }
  const [packageData] = await enrichPackagesWithUserAndReviews([doctorPackage]);
  return packageData;
};

export const getDoctorPackageById = async ({ package_id }) => {
  const doctorPackage = await getApprovedDoctorPackageByIdRecord(package_id);
  if (!doctorPackage) {
    throw new AppError(5, 'Doctor package not found');
  }

  const [packageData] = await enrichPackagesWithUserAndReviews([doctorPackage]);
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
  await invalidatePackageCache();
  return packageData;
};

export const deactivateDoctorPackage = async (userId) => {
  const doctorProfileId = await getDoctorProfileId(userId, 5, 'Doctor package not found');
  await deactivateDoctorPackageRecord(doctorProfileId);
  const doctorPackage = await getDoctorPackage(doctorProfileId);
  const users = await getUserInfoBatch([doctorPackage.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([doctorPackage], users);
  await invalidatePackageCache();
  return packageData;
};

export const getDoctorPackages = async (request) => {
  const { count, rows } = await getDoctorPackageRecords(request);
  return {
    data: await enrichPackagesWithUserAndReviews(rows),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const reviewDoctorPackage = async (request) => {
  const doctorPackage = await reviewDoctorPackageRecord(request);

  const isApproved = doctorPackage.status === 'APPROVED';
  if (isApproved) {
    await invalidatePackageCache();
  }

  try {
    await sendNotification({
      user_id: doctorPackage.user_id,
      type: 'ACCOUNT_STATUS',
      title: isApproved ? 'Package Approved' : 'Package Rejected',
      body: isApproved
        ? 'Your doctor package has been approved and is now visible to patients.'
        : 'Your doctor package has been rejected. Please review the feedback.',
      data: JSON.stringify({}),
    });
  } catch (error) {
    // console.error('Error sending notification:', error.message);
  }

  const packageWithProfile = await getDoctorPackage(doctorPackage.doctor_profile_id);
  const users = await getUserInfoBatch([packageWithProfile.doctorProfile.user_id]);
  const [packageData] = addUserInfoToPackages([packageWithProfile], users);

  return packageData;
};

export const getApprovedDoctorPackages = async (request) => {
  const { count, rows } = await getApprovedDoctorPackageRecords(request);
  const returnData = {
    data: await enrichPackagesWithUserAndReviews(rows),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
  await redisClient.setEx(
    `approved_packages:${JSON.stringify(request)}`,
    3600,
    JSON.stringify(returnData),
  );
  return returnData;
};
