import DoctorProfile from '../models/DoctorProfile.js';
import { AppError } from '../utils/AppError.js';

//apply the doctor role
export const addDoctorRole = async (doctorRoleData) => {
  const checkProfile = await DoctorProfile.findOne({
    where: {
      user_id: doctorRoleData.user_id,
    },
  });

  if (checkProfile) {
    if (checkProfile.kyc_status !== 'REJECTED') {
      throw new AppError(6, 'Doctor profile already exists or is under review');
    }

    await checkProfile.update({
      ...doctorRoleData,
      kyc_status: 'PENDING',
      rejection_reason: null,
      approved_at: null,
    });

    return;
  }

  await DoctorProfile.create({
    ...doctorRoleData,
    kyc_status: 'PENDING',
  });

  return;
};
