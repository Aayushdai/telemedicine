import doctorClient from '../grpc/clients/doctor.client.js';

export const applyForDoctorRole = (doctorData) => {
  return new Promise((resolve, reject) => {
    doctorClient.createDoctorProfile(doctorData, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const getAppliedRoleHistory = (userId, offset, limit) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorRoleApplicationHistory({ userId, offset, limit }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const cancelApplicationRequest = (applicaitionId, user_id) => {
  return new Promise((resolve, reject) => {
    doctorClient.cancelApplicationRequest(
      { user_id, applicationId: applicaitionId },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const getDoctorProfile = (userId) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorProfile({ userId }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
