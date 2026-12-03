import {
  getAllUsersProfile,
  updateUser,
  updateStatus,
  reviewDoctorApplication,
} from '../services/admin.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { getGrpcStatusInfo } from '../utils/statusLookup.js';
import { AppError } from '../utils/AppError.js';

export const getAllUsers = async (_req, res, next) => {
  try {
    const users = await getAllUsersProfile();
    res.status(200).json({
      message: 'Users fetched successfully',
      users,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const updateData = req.body;
    const updatedUser = await updateUser(userId, updateData);
    res.status(200).json({
      message: 'User profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { account_status } = req.body;
    const updatedUser = await updateStatus(userId, account_status);
    res.status(200).json({
      message: 'User status updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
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
    if (error instanceof AppError) {
      return next(error);
    }

    if (typeof error.code === 'number') {
      const httpInfo = getGrpcStatusInfo(error.code);
      return next(new AppError(httpInfo.httpCode, error.details));
    }
    return next(error);
  }
};
