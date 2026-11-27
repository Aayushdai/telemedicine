import DoctorProfile from '../models/DoctorProfile.js';
import DoctorApplication from '../models/DoctorApplication.js';
import { AppError } from '../utils/AppError.js';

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
