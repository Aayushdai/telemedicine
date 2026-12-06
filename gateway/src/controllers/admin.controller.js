import {
  getAllUsersProfile,
  updateUser,
  updateStatus,
  reviewDoctorApplication,
} from '../services/admin.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const response = await getAllUsersProfile(req.query.offset, req.query.limit);
    return sucessResponse(
      res,
      200,
      'Users fetched successfully',
      response.users,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const updateData = req.body;
    const updatedUser = await updateUser(userId, updateData);
    return sucessResponse(res, 200, 'User profile updated successfully', updatedUser);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { account_status } = req.body;
    const updatedUser = await updateStatus(userId, account_status);
    return sucessResponse(res, 200, 'User status updated successfully', updatedUser);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const UpdateReviewedApplicaion = async (req, res, next) => {
  try {
    const data = {
      ...req.params,
      ...req.body,
      user_id: req.user.userId,
    };

    const response = await reviewDoctorApplication(data);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};
