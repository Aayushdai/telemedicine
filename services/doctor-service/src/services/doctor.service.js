import {
  addDoctorRole,
  getDoctorRoleApplications,
  cancelRoleApplication,
  updateDoctorRoleApplication,
  getAllDoctorApplications as getAllDoctorApplicationsRepo,
  getDoctorApplicationByID as getDoctorApplicationByIDRepo,
} from '../repositories/doctor-application.repository.js';

import { getDoctorProfile } from '../repositories/doctor-profile.repository.js';

import { getUserInfoBatch, getUsersByRole, getUserProfile } from '../grpc/clients/user.client.js';

import { AppError } from '../../../../shared/utils/AppError.js';
import logger from '../../../../shared/utils/logger.js';
import notificationClient from '../grpc/clients/notification.client.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import AppointmentRepository from '../repositories/appointment.repo.js';

const sendNotification = (request) =>
  new Promise((resolve, reject) => {
    notificationClient.createNotification(request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

export const applyDoctorRole = async (doctorData) => {
  const userProfile = await getUserProfile(doctorData.user_id);

  if (!userProfile.profile_exists) {
    throw new AppError(3, 'Profile Completion is required before applying for a doctor role');
  }

  const application = await addDoctorRole(doctorData);

  try {
    await sendNotification({
      user_id: application.user_id,
      type: 'DOCTOR_ROLE_APPLICATION',
      title: 'Application Submitted',
      body: 'Your doctor role application has been submitted sucessfully',
      data: JSON.stringify({
        application_id: application.id,
      }),
    });

    logger.info('Doctor role application notification sent', {
      applicationId: application.id,
      userId: application.user_id,
    });
  } catch (error) {
    logger.error('Failed to send doctor application notification', {
      applicationId: application.id,
      userId: application.user_id,
      error: error.message,
    });
  }

  // Notify admins about the new application
  try {
    const adminIds = await getUsersByRole('ADMIN');

    await Promise.all(
      adminIds.map((adminId) =>
        sendNotification({
          user_id: adminId,
          type: 'NEW_DOCTOR_APPLICATION',
          title: 'New Doctor Application',
          body: 'A new doctor role application has been submitted and is waiting review',
          data: JSON.stringify({
            application_id: application.id,
            applicant_user_id: application.user_id,
          }),
        }),
      ),
    );

    logger.info('Admin notifications sent for new doctor application', {
      applicationId: application.id,
      adminCount: adminIds.length,
    });
  } catch (error) {
    logger.error('Failed to send doctor application notifications to admins', {
      applicationId: application.id,
      error: error.message,
    });
  }

  logger.info('Doctor role application submitted successfully', {
    applicationId: application.id,
    userId: application.user_id,
  });

  return application;
};

export const getDoctorRoleApplication = async (reqData) => {
  const { count, rows } = await getDoctorRoleApplications(reqData);

  logger.info('Doctor role applications retrieved', {
    resultCount: rows.length,
    totalCount: count,
  });

  return {
    data: rows,
    pagination: createPagination(count, rows, reqData.limit, reqData.offset),
  };
};

export const cancelApplication = async (data) => {
  await cancelRoleApplication(data);

  logger.info('Doctor role application cancelled', {
    applicationId: data.application_id,
    userId: data.user_id,
  });

  return;
};

export const getDoctorProfiles = async (userId) => {
  const doctorProfile = await getDoctorProfile(userId);

  if (!doctorProfile) {
    throw new AppError(5, 'Doctor Profile Not found');
  }

  const userProfile = await getUserProfile(userId);

  logger.info('Doctor profile retrieved successfully', {
    userId,
    doctorProfileId: doctorProfile.id,
  });

  return {
    ...userProfile,
    ...doctorProfile.toJSON(),
  };
};

export const getAllDoctorApplications = async (reqData) => {
  const response = await getAllDoctorApplicationsRepo(reqData);

  const applications = response.rows.map((row) => row.toJSON());

  const userIds = [...new Set(applications.map((application) => application.user_id))];

  const userInfo = userIds.length ? await getUserInfoBatch(userIds) : [];

  const userInfoById = new Map(userInfo.map((user) => [user.user_id, user]));

  const rows = applications.map((application) => {
    const applicant = userInfoById.get(application.user_id);

    if (!applicant) {
      throw new Error(`Applicant user ${application.user_id} was not returned by user-service`);
    }

    return {
      ...application,
      full_name: applicant.full_name,
    };
  });

  logger.info('All doctor applications retrieved successfully', {
    resultCount: rows.length,
    totalCount: response.count,
  });

  return {
    rows,
    count: response.count,
  };
};

export const getDoctorApplicationByIDService = async (applicationId) => {
  const application = await getDoctorApplicationByIDRepo(applicationId);

  logger.info('Doctor application retrieved', {
    applicationId,
  });

  return application;
};

export const reviewDoctorApplicationService = async (data) => {
  const application = await updateDoctorRoleApplication(data);

  const isApproved = application.kyc_status === 'APPROVED';

  try {
    await sendNotification({
      user_id: application.user_id,
      type: 'DOCTOR_ACCOUNT_STATUS',
      title: isApproved ? 'Application Approved' : 'Application Rejected',
      body: isApproved
        ? 'Your doctor application has been approved.'
        : 'Your doctor application has been rejected.',
      data: JSON.stringify({}),
    });

    logger.info('Doctor application review notification sent', {
      applicationId: application.id,
      userId: application.user_id,
      status: application.kyc_status,
    });
  } catch (error) {
    logger.error('Failed to send doctor application review notification', {
      applicationId: application.id,
      userId: application.user_id,
      error: error.message,
    });
  }

  logger.info('Doctor application reviewed successfully', {
    applicationId: application.id,
    userId: application.user_id,
    status: application.kyc_status,
  });

  return isApproved ? 'Application Approved' : 'Application Rejected';
};

// Get all appointments belonging to a doctor with pagination and filtering
export const getDoctorAppointments = async ({ user_id, status, limit, offset }) => {
  const doctorProfile = await getDoctorProfile(user_id);

  if (!doctorProfile) {
    throw new AppError(5, 'Doctor not found');
  }

  const result = await AppointmentRepository.getAppointmentsByDoctorId(user_id, {
    status,
    limit,
    offset,
  });

  logger.info('Doctor appointments retrieved successfully', {
    userId: user_id,
    status,
    resultCount: result.rows?.length,
  });

  return result;
};
