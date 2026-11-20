import { addDoctorRole } from '../repositories/doctor.repository.js';

export const applyDoctorRole = async (data) => {
  const doctorData = data.doctorInfo;
  const specilizationData = data.specilizationInfo;

  const result = await addDoctorRole(specilizationData, doctorData);
  return result;
};
