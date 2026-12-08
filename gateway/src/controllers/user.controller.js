import {
  getAllUsers as getAllUsersService,
  getUserProfile as getUserProfileService,
  createUserProfile as createUserProfileService,
  updateUserProfile as updateUserProfileService,
  updateUserStatus as updateUserStatusService,
  requestAccountDeletion as requestAccountDeletionService,
  getAccountDeletionRequests as getAccountDeletionRequestsService,
  reviewAccountDeletion as reviewAccountDeletionService,
  seeallappointment as seeallappointmentService,
  selectappointment as selectappointmentService,
  myappointment as myappointmentService,
  cancelmyappointment as cancelmyappointmentService,
} from '../services/user.service.js';

import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const response = await getAllUsersService(Number(req.query.offset), Number(req.query.limit));

    return sucessResponse(
      res,
      200,
      'Users retrieved successfully',
      response.users,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    const response = await getUserProfileService(Number(req.params.id));

    return sucessResponse(res, 200, 'User profile retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getOwnUserProfile = async (req, res, next) => {
  try {
    const response = await getUserProfileService(Number(req.user.userId));

    return sucessResponse(res, 200, 'User profile retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const createUserProfile = async (req, res, next) => {
  try {
    const response = await createUserProfileService(Number(req.user.userId), req.body);

    return sucessResponse(res, 201, 'User profile created successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateOwnUserProfile = async (req, res, next) => {
  try {
    const response = await updateUserProfileService(Number(req.user.userId), req.body);

    return sucessResponse(res, 200, 'User profile updated successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const response = await updateUserStatusService(Number(req.params.id), req.body.account_status);

    return sucessResponse(res, 200, 'User status updated successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const requestAccountDeletion = async (req, res, next) => {
  try {
    const response = await requestAccountDeletionService(Number(req.user.userId));

    return sucessResponse(res, 202, response.message, response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getAccountDeletionRequests = async (req, res, next) => {
  try {
    const { offset, limit, status } = req.query;

    const response = await getAccountDeletionRequestsService(Number(offset), Number(limit), status);

    return sucessResponse(
      res,
      200,
      'Account deletion requests retrieved successfully',
      response.requests,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const reviewAccountDeletion = async (req, res, next) => {
  try {
    const response = await reviewAccountDeletionService({
      request_id: Number(req.params.requestId),
      admin_id: Number(req.user.userId),
      ...req.body,
    });

    return sucessResponse(res, 200, response.message, response);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Get all appointments belonging to a specific doctor
export const seeallappointment = async (req, res, next) => {
  try {
    const doctorId = Number(req.query.doctor_id);

    const response = await seeallappointmentService(doctorId);

    return sucessResponse(res, 200, 'Appointments retrieved successfully', response.appointments);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Patient books an appointment
export const selectappointment = async (req, res, next) => {
  try {
    const { id, status, reason } = req.body;

    const response = await selectappointmentService(
      Number(id),
      Number(req.user.userId),
      status,
      reason,
    );

    return sucessResponse(res, 201, 'Appointment selected successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Get appointments belonging to the authenticated patient
export const myappointment = async (req, res, next) => {
  try {
    const response = await myappointmentService(Number(req.user.userId));

    return sucessResponse(
      res,
      200,
      'My appointments retrieved successfully',
      response.appointments,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

// Patient requests appointment cancellation
export const cancelmyappointment = async (req, res, next) => {
  try {
    const { id, cancellation_reason } = req.body;

    const response = await cancelmyappointmentService(
      Number(id),
      Number(req.user.userId),
      cancellation_reason,
    );

    return sucessResponse(res, 200, 'Appointment cancellation requested successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};
