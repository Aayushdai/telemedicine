import { DoctorApplication, Specialization } from '../models/index.js';
import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createDoctorProfile, doctorProfileExists } from './doctor-profile.repository.js';

export const addDoctorRole = async (doctorRoleData) => {
  if (await doctorProfileExists(doctorRoleData.user_id)) {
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
    reviewed_at: new Date(),
    kyc_status: 'PENDING',
  });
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
        as: 'specialization',
        attributes: ['name'],
        required: false,
      },
    ],
    offset: reqData.offset,
    limit: reqData.limit,
    order: [['created_at', 'DESC']],
  });
};

export const getAllDoctorApplications = async (reqData = {}) => {
  const status = (reqData.status || 'all').toUpperCase();
  const statuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

  if (!statuses.includes(status)) {
    throw new AppError(3, 'Invalid doctor application status filter');
  }

  return await DoctorApplication.findAndCountAll({
    where: status === 'ALL' ? {} : { kyc_status: status },
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['name'],
        required: false,
      },
    ],
    offset: reqData.offset,
    limit: reqData.limit,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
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
};

export const updateDoctorRoleApplication = async (data) => {
  const { applicationId, kyc_status, rejection_reason } = data;

  return await sequelize.transaction(async (transaction) => {
    const application = await DoctorApplication.findByPk(applicationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!application) throw new AppError(5, 'Doctor Application not found');
    if (application.kyc_status !== 'PENDING') throw new AppError(3, 'Application already reviewd');

    if (kyc_status === 'REJECTED') {
      await application.update(
        {
          kyc_status: 'REJECTED',
          rejection_reason,
          reviewed_at: new Date(),
        },
        { transaction },
      );
      return 0;
    } else if (kyc_status === 'APPROVED') {
      await createDoctorProfile(application, transaction);

      await application.update(
        {
          kyc_status: 'APPROVED',
          reviewed_at: new Date(),
        },
        { transaction },
      );
      return 1;
    } else {
      throw new AppError(3, 'Invalid application status');
    }
  });
};
