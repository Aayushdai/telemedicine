import { updateDoctorRoleApplication } from '../repositories/doctor-application.repository.js';
import {
  getAllDoctorApplications as getAllDoctorApplicationsRepo,
  getDoctorApplicationByID as getDoctorApplicationByIDRepo,
} from '../repositories/doctor-application.repository.js';
import { getUserInfoBatch } from '../grpc/clients/user.client.js';

export const getAllDoctorApplications = async (reqData) => {
  const response = await getAllDoctorApplicationsRepo(reqData);
  const applications = response.rows.map((row) => row.toJSON());
  const userIds = [...new Set(applications.map((application) => application.user_id))];
  const userInfo = userIds.length ? await getUserInfoBatch(userIds) : [];
  const userInfoById = new Map(userInfo.map((user) => [user.user_id, user]));

  return {
    rows: applications.map((application) => {
      const applicant = userInfoById.get(application.user_id);
      if (!applicant) {
        throw new Error(`Applicant user ${application.user_id} was not returned by user-service`);
      }

      return {
        ...application,
        full_name: applicant.full_name,
      };
    }),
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
