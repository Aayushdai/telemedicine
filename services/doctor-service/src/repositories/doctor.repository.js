import DoctorProfile from '../models/DoctorProfile.js';
import DoctorApplication from '../models/DoctorApplication.js';
import Specialization from '../models/Specialization.js';
import { AppError } from '../../../../shared/utils/AppError.js';

export const addDoctorRole = async (doctorRoleData) => {
  const checkProfile = await DoctorProfile.findOne({
    where: {
      user_id: doctorRoleData.user_id,
    },
  });

  if (checkProfile) {
    throw new AppError(6, 'Doctor role already exists');
  }

  const latestApplication = await DoctorApplication.findOne({
    where: {
      user_id: doctorRoleData.user_id,
    },
    order: [['created_at', 'DESC']],
  });

  if (latestApplication) {
    if (latestApplication.kyc_status === 'PENDING') {
      throw new AppError(6, 'Doctor application is already under review');
    }
  }

  await DoctorApplication.create({
    ...doctorRoleData,
    kyc_status: 'PENDING',
  });

  return;
};

export const getDoctorRoleApplications = async (reqData) => {
  return await DoctorApplication.findAndCountAll({
    where: {
      user_id: reqData.userId,
    },
    attributes: [
      'license_number',
      'qualification',
      'experience_years',
      'graduated_from',
      'bio',
      'kyc_status',
      'rejection_reason',
      'reviewed_at',
      'submitted_at',
    ],
    include: [
      {
        model: Specialization,
        attributes: ['name'],
        required: false,
      },
    ],
    offset: reqData.offset,
    limit: reqData.limit,
    order: [['created_at', 'DESC']],
  });
};

export const cancelRoleApplication = async (data) => {
  const application = await DoctorApplication.findOne({
    where: {
      id: data.applicationId,
      user_id: data.user_id,
    },
  });
  if (!application) {
    throw new AppError(5, 'Role application request not found');
  }
  if (
    application.kyc_status === 'CANCELLED' ||
    application.kyc_status === 'APPROVED' ||
    application.kyc_status === 'REJECTED'
  ) {
    throw new AppError(3, 'Application already updated');
  }

  await DoctorApplication.update(
    {
      kyc_status: 'CANCELLED',
    },
    {
      where: {
        id: data.applicationId,
        user_id: data.user_id,
        kyc_status: 'PENDING',
      },
    },
  );
  return;
};

export const getDoctorProfile = async (userId) => {
  return await DoctorProfile.findOne({
    where: {
      user_id: userId,
    },
    attributes: ['qualification', 'experience_years', 'graduated_from', 'bio', 'created_at'],
    include: [
      {
        model: Specialization,
        attributes: ['name', 'description'],
      },
    ],
  });
};
