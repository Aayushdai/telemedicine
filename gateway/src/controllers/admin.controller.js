import {
  getAllUsersProfile,
  getUserById,
  updateUser,
  updateStatus,
} from '../services/admin.service.js';

import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

// Get all users
export const getAllUsers = async (req, res, next) => {
  try {
    const { offset, limit } = req.query;
    const response = await getAllUsersProfile(Number(offset), Number(limit));

    return sucessResponse(res, 200, 'Users retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Get user by ID
export const getUserProfile = async (req, res, next) => {
  try {
    const response = await getUserById(Number(req.params.id));

    return sucessResponse(res, 200, 'User retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Update user
export const updateUserProfile = async (req, res, next) => {
  try {
    const response = await updateUser(Number(req.params.id), req.body);

    return sucessResponse(res, 200, 'User updated successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Update user status
export const updateUserStatus = async (req, res, next) => {
  try {
    const response = await updateStatus(Number(req.params.id), req.body.account_status);

    return sucessResponse(res, 200, 'User status updated successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};
