import { updateDoctorRoleApplication } from '../repositories/admin.repositories.js';

export const reviewDoctorApplicationService = async (data) => {
  const response = await updateDoctorRoleApplication(data);
  if (response === 0) {
    return 'Application Rejected';
  } else {
    return 'Application Approved';
  }
};
