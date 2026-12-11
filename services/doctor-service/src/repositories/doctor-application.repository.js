import { DoctorApplication, Specialization } from '../models/index.js';
import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createDoctorProfile, doctorProfileExists } from './doctor-profile.repository.js';

// Add Doctor Role Application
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

  if (latestApplication?.kyc_status === 'PENDING') {
    throw new AppError(6, 'Doctor application is already under review');
  }

  return await DoctorApplication.create({
    ...doctorRoleData,
    reviewed_at: new Date(),
    kyc_status: 'PENDING',
  });
};

// Get Doctor Role Applications By User ID
export const getDoctorRoleApplications = async (reqData) => {
  return await DoctorApplication.findAndCountAll({
    where: {
      user_id: reqData.userId,
    },
    attributes: [
      'id',
      'user_id',
      'license_number',
      'qualification',
      'experience_years',
      'graduated_from',
      'bio',
      'kyc_status',
      'rejection_reason',
      'reviewed_at',
      'submitted_at',
      'created_at',
      'updated_at',
    ],
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['id', 'name'],
        required: false,
      },
    ],
    offset: reqData.offset,
    limit: reqData.limit,
    order: [['created_at', 'DESC']],
  });
};

// Get All Doctor Applications
export const getAllDoctorApplications = async (reqData = {}) => {
  const status = (reqData.kyc_status || 'ALL').toUpperCase();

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
        attributes: ['id', 'name'],
        required: false,
      },
    ],
    offset: reqData.offset ?? 0,
    limit: reqData.limit ?? 10,
    distinct: true,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
};

export const getDoctorApplicationByID = async (applicationId) => {
  const application = await DoctorApplication.findByPk(applicationId, {
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['id', 'name'],
        required: false,
      },
    ],
  });

  if (!application) {
    throw new AppError(5, 'Doctor application not found');
  }

  return application;
};

// Cancel Doctor Role Application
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

  if (application.kyc_status !== 'PENDING') {
    throw new AppError(3, 'Application already updated');
  }

  const [updatedRows] = await DoctorApplication.update(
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

  if (updatedRows === 0) {
    throw new AppError(3, 'Application already updated');
  }

  return true;
};

// Update / Review Doctor Role Application
export const updateDoctorRoleApplication = async (data) => {
  const { applicationId, kyc_status, rejection_reason } = data;

  return await sequelize.transaction(async (transaction) => {
    const application = await DoctorApplication.findByPk(applicationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!application) {
      throw new AppError(5, 'Doctor Application not found');
    }

    if (application.kyc_status !== 'PENDING') {
      throw new AppError(3, 'Application already reviewed');
    }

    if (kyc_status === 'REJECTED') {
      await application.update(
        {
          kyc_status: 'REJECTED',
          rejection_reason: rejection_reason || null,
          reviewed_at: new Date(),
        },
        { transaction },
      );

      return application;
    }

    if (kyc_status === 'APPROVED') {
      await createDoctorProfile(application, transaction);

      await application.update(
        {
          kyc_status: 'APPROVED',
          rejection_reason: null,
          reviewed_at: new Date(),
        },
        { transaction },
      );

      return application;
    }

    throw new AppError(3, 'Invalid application status');
  });
};
