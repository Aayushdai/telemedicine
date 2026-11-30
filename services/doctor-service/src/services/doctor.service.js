import { addDoctorRole, getDoctorRoleApplications } from '../repositories/doctor.repository.js';

export const applyDoctorRole = async (doctorData) => {
  await addDoctorRole(doctorData);
  return;
};

export const getDoctorRoleApplication = async (reqData) => {
  const response = await getDoctorRoleApplications(reqData);
  return response;
};
