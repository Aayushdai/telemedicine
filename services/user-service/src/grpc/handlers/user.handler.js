import {
  createUserProfile,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  updateUserStatus,
  getUserInfoBatch,
  requestAccountDeletion,
  getAccountDeletionRequests,
  reviewAccountDeletion,
  getUsersByRole,
} from '../../services/User.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { bookAppointment } from '../../services/finddoctoravailiability.service.js';
import {
  createPackageReview,
  deletePackageReview,
  updatePackageReview,
} from '../../services/packageReview.service.js';

export const getAllUsersHandler = async (call, callback) => {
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

export const getUsersByRoleHandler = async (call, callback) => {
  try {
    const response = await getUsersByRole(call.request.role);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getUserProfileHandler = async (call, callback) => {
  try {
    const user = await getUserProfile(call.request.user_id);
    return callback(null, user);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const createUserProfileHandler = async (call, callback) => {
  try {
    const user = await createUserProfile(call.request);
    return callback(null, user);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateUserProfileHandler = async (call, callback) => {
  try {
    const user = await updateUserProfile(call.request);
    return callback(null, user);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateUserStatusHandler = async (call, callback) => {
  try {
    const { user_id, account_status } = call.request;
    const user = await updateUserStatus(user_id, account_status);
    return callback(null, user);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getUserInfoBatchHandler = async (call, callback) => {
  try {
    const users = await getUserInfoBatch(call.request.user_ids);
    return callback(null, { users });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const requestAccountDeletionHandler = async (call, callback) => {
  try {
    const response = await requestAccountDeletion(call.request.user_id);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAccountDeletionRequestsHandler = async (call, callback) => {
  try {
    const response = await getAccountDeletionRequests(call.request);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const reviewAccountDeletionHandler = async (call, callback) => {
  try {
    const response = await reviewAccountDeletion(call.request);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const selectappointmentHandler = async (call, callback) => {
  try {
    const appointment = await bookAppointment(call.request);
    return callback(null, appointment);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const createPackageReviewHandler = async (call, callback) => {
  try {
    const response = await createPackageReview(call.request);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updatePackageReviewHandler = async (call, callback) => {
  try {
    const response = await updatePackageReview(call.request);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deletePackageReviewHandler = async (call, callback) => {
  try {
    const response = await deletePackageReview(call.request);
    return callback(null, response);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
