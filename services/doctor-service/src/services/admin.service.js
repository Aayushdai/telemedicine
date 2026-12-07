import { updateDoctorRoleApplication } from '../repositories/doctor-application.repository.js';
import {
  getAllDoctorApplications as getAllDoctorApplicationsRepo,
  getDoctorApplicationByID as getDoctorApplicationByIDRepo,
} from '../repositories/doctor-application.repository.js';

export const getAllDoctorApplications = async (reqData) => {
  const response = await getAllDoctorApplicationsRepo(reqData);

  return {
    rows: response.rows,
    count: response.count,
  };
};

export const getDoctorApplicationByIDService = async (applicationId) => {
  const response = await getDoctorApplicationByIDRepo(applicationId);
  return response;
};

export const reviewDoctorApplicationService = async (data) => {
  const response = await updateDoctorRoleApplication(data);
  if (response === 0) {
    return 'Application Rejected';
  } else {
    return 'Application Approved';
  }
};
