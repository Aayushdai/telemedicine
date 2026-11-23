import DoctorProfile from '../models/DoctorProfile.js';

//apply the doctor role
export const addDoctorRole = async (doctorRoleData) => {
  const doctorResult = await DoctorProfile.create(doctorRoleData);

  return doctorResult;
};
