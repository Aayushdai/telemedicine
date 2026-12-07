import {
  getAllUsers,
  getUserById,
  updateUserProfile,
  updateUserStatus,
} from '../../services/User.service.js';

import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

// Fetch all users
export const getAllUserHandler = async (call, callback) => {
  try {
    const response = await getAllUsers(call.request);

    return callback(null, {
      users: response.data,
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

// Fetch user by ID
export const getUserByIdHandler = async (call, callback) => {
  try {
    const { id } = call.request;

    const user = await getUserById(id);

    return callback(null, { user });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

// Update user profile
export const updateUserHandler = async (call, callback) => {
  try {
    const { id, first_name, last_name, phone_number } = call.request;

    const user = await updateUserProfile(id, {
      first_name,
      last_name,
      phone_number,
    });

    return callback(null, { user });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

// Update user account status
export const updateStatusHandler = async (call, callback) => {
  try {
    const { id, account_status } = call.request;

    const user = await updateUserStatus(id, account_status);

    return callback(null, { user });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
