import { addDoctorRole } from '../repositories/doctor.repository.js';

export const applyDoctorRole = async (doctorData) => {
  await addDoctorRole(doctorData);
  return;
};
