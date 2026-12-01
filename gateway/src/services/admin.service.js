import adminClient from '../grpc/clients/admin.client.js';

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
      resolve(response);
    });
  });
};

export const updateStatus = (userId, account_status) => {
  return new Promise((resolve, reject) => {
    adminClient.updateStatus({ id: userId, account_status }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const updateDoctorApplication = (userId, applicationId, action) => {
  return new Promise((resolve, reject) => {
    adminClient.updateDoctorApplication({ userId, applicationId, action }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};
