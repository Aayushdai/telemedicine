import userClient from '../grpc/clients/user.client.js';

const callUserService = (method, request) =>
  new Promise((resolve, reject) => {
    userClient[method](request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

export const getAllUsers = (offset, limit) => callUserService('getAllUsers', { offset, limit });

export const getUserProfile = (userId) => callUserService('getUserProfile', { user_id: userId });

export const createUserProfile = (userId, profileData) =>
  callUserService('createUserProfile', { user_id: userId, ...profileData });

export const updateUserProfile = (userId, updateData) => {
  const request = { user_id: userId };
  for (const field of [
    'first_name',
    'last_name',
    'phone_number',
    'date_of_birth',
    'gender',
    'address',
  ]) {
    const hasField = Object.hasOwn(updateData, field);
    request[field] = updateData[field] ?? '';
    request[`has_${field}`] = hasField;
  }
  return callUserService('updateUserProfile', request);
};

export const updateUserStatus = (userId, account_status) =>
  callUserService('updateUserStatus', { user_id: userId, account_status });

export const requestAccountDeletion = (userId) =>
  callUserService('requestAccountDeletion', { user_id: userId });

export const getAccountDeletionRequests = (offset, limit, status) =>
  callUserService('getAccountDeletionRequests', { offset, limit, status });

export const reviewAccountDeletion = (requestData) =>
  callUserService('reviewAccountDeletion', requestData);
