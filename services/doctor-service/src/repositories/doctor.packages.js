import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { DoctorPackage, DoctorProfile, Specialization } from '../models/index.js';

const packageIncludes = () => [
  {
    model: DoctorProfile,
    as: 'doctorProfile',
    attributes: ['id', 'user_id', 'qualification', 'experience_years', 'bio'],
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['name', 'description'],
        required: false,
      },
    ],
  },
];

export const getDocotorPackageID = async (doctorProfileId) => {
  const doctorPackage = await DoctorPackage.findOne({
    where: { doctor_profile_id: doctorProfileId },
    attributes: ['id'],
  });

  return doctorPackage?.id ?? null;
};

export const getDoctorProfileForUser = async (userId) =>
  DoctorProfile.findOne({
    where: { user_id: userId },
    attributes: ['id'],
  });

export const getDoctorPackageByProfileId = async (doctorProfileId) =>
  DoctorPackage.findOne({
    where: { doctor_profile_id: doctorProfileId },
  });

export const getDoctorPackageById = async (doctorPackageId) =>
  DoctorPackage.findByPk(doctorPackageId);

export const getApprovedDoctorPackageById = async (doctorPackageId) =>
  DoctorPackage.findOne({
    where: { id: doctorPackageId, status: 'APPROVED' },
    include: packageIncludes(),
  });

export const getDoctorPackage = async (doctorProfileId) =>
  DoctorPackage.findOne({
    where: { doctor_profile_id: doctorProfileId },
    include: packageIncludes(),
  });

export const createDoctorPackage = async (doctorProfileId, packageData) =>
  DoctorPackage.create({
    ...packageData,
    doctor_profile_id: doctorProfileId,
    status: 'PENDING',
  });

export const updateDoctorPackage = async (doctorProfileId, packageData) =>
  sequelize.transaction(async (transaction) => {
    const doctorPackage = await DoctorPackage.findOne({
      where: { doctor_profile_id: doctorProfileId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!doctorPackage) {
      return DoctorPackage.create(
        {
          ...packageData,
          doctor_profile_id: doctorProfileId,
          status: 'PENDING',
        },
        { transaction },
      );
    }

    if (!['APPROVED', 'REJECTED'].includes(doctorPackage.status)) {
      throw new AppError(9, 'Only approved or rejected packages can be updated');
    }

    await doctorPackage.update(
      {
        ...packageData,
        status: 'PENDING',
        rejection_reason: null,
        reviewed_at: null,
      },
      { transaction },
    );

    return doctorPackage;
  });

export const deactivateDoctorPackage = async (doctorProfileId) =>
  sequelize.transaction(async (transaction) => {
    const doctorPackage = await DoctorPackage.findOne({
      where: { doctor_profile_id: doctorProfileId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!doctorPackage) {
      throw new AppError(5, 'Doctor package not found');
    }
    if (doctorPackage.status !== 'APPROVED') {
      throw new AppError(9, 'Only approved packages can be deactivated');
    }

    await doctorPackage.update({ status: 'INACTIVE' }, { transaction });
    return doctorPackage;
  });

export const getDoctorPackages = async ({ status, limit, offset }) =>
  DoctorPackage.findAndCountAll({
    where: status && status !== 'ALL' ? { status } : {},
    include: packageIncludes(),
    limit,
    offset,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

export const getApprovedDoctorPackages = async ({ limit, offset }) =>
  DoctorPackage.findAndCountAll({
    where: { status: 'APPROVED' },
    include: packageIncludes(),
    limit,
    offset,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

export const reviewDoctorPackage = async ({ package_id, status, rejection_reason }) =>
  sequelize.transaction(async (transaction) => {
    const doctorPackage = await DoctorPackage.findByPk(package_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!doctorPackage) {
      throw new AppError(5, 'Doctor package not found');
    }
    if (doctorPackage.status !== 'PENDING') {
      throw new AppError(9, 'Only pending packages can be reviewed');
    }

    await doctorPackage.update(
      {
        status,
        rejection_reason: status === 'REJECTED' ? rejection_reason : null,
        reviewed_at: new Date(),
      },
      { transaction },
    );

    return doctorPackage;
  });
