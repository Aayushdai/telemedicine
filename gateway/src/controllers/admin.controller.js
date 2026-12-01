import {
  getAllUsersProfile,
  updateUser,
  updateStatus,
  updateDoctorApplication,
} from '../services/admin.service.js';

export const getAllUsers = async (req, res, next) => {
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

export const updatedDoctorApplication = async (req, res, next) => {
  try {
    const userId = req.user.uerId;
    const { applicationId, action } = req.params;
    const response = await updateDoctorApplication(userId, applicationId, action);
    res.status(204);
  } catch (error) {
    next(error);
  }
};
