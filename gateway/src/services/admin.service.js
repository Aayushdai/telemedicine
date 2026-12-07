import adminClient from '../grpc/clients/admin.client.js';

export const getAllUsersProfile = (offset, limit) => {
  return new Promise((resolve, reject) => {
    adminClient.getAllUser({ offset, limit }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    adminClient.getUserById({ id }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const updateUser = (userId, updateData) => {
  return new Promise((resolve, reject) => {
    adminClient.updateUser({ ...updateData, id: userId }, (error, response) => {
      if (error) return reject(error);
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
