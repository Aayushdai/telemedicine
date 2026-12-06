import adminClient from '../grpc/clients/admin.client.js';
import doctorClient from '../grpc/clients/doctor.client.js';

export const getAllUsersProfile = () => {
  return new Promise((resolve, reject) => {
    adminClient.getAllUser({}, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response.users);
    });
  });
};

export const updateUser = (userId, updateData) => {
  return new Promise((resolve, reject) => {
    adminClient.updateUser({ ...updateData, id: userId }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response.user);
    });
  });
};

export const updateStatus = (userId, account_status) => {
  return new Promise((resolve, reject) => {
    adminClient.updateStatus({ id: userId, account_status }, (error, response) => {
      if (error) return reject(error);
      resolve(response.user);
    });
  });
};

export const reviewDoctorApplication = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.reviewDoctorApplication(data, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};
