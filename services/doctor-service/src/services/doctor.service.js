import { addDoctorRole } from '../repositories/doctor.repository.js';

export const applyDoctorRole = async (doctorData) => {
  const result = await addDoctorRole(doctorData);
  return result;
};
