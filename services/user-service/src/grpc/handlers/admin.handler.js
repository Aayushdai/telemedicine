import grpc from '@grpc/grpc-js';

import { getAllUsers, updateUserProfile, updateUserStatus } from '../../services/User.service.js';

// Fetch all users
export const getAllUserHandler = async (call, callback) => {
  try {
    const users = await getAllUsers();

    callback(null, { users });
  } catch (error) {
    console.error('Get all users error:', error);

    callback({
      code: grpc.status.INTERNAL,
      details: 'Failed to fetch users',
    });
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

    callback(null, { user });
  } catch (error) {
    console.error('Update user error:', error);

    callback({
      code: error.message === 'User not found' ? grpc.status.NOT_FOUND : grpc.status.INTERNAL,
      details: error.message === 'User not found' ? error.message : 'Failed to update user',
    });
  }
};

// Update user account status
export const updateStatusHandler = async (call, callback) => {
  try {
    const { id, account_status } = call.request;

    const user = await updateUserStatus(id, account_status);

    callback(null, {
      id: user.id,
      account_status: user.account_status,
    });
  } catch (error) {
    console.error('Update user status error:', error);

    callback({
      code: error.message === 'User not found' ? grpc.status.NOT_FOUND : grpc.status.INTERNAL,
      details: error.message === 'User not found' ? error.message : 'Failed to update user status',
    });
  }
};
