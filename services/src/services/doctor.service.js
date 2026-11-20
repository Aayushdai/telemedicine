import { addDoctorRole } from '../repositories/doctor.repository.js';

export const applyDoctorRole = async (data) => {
  const doctorData = data.doctorInfo;

  const result = await addDoctorRole(doctorData);
  return result;
};
