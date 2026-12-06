import {
  applyForDoctorRole,
  getAppliedRoleHistory,
  cancelApplicationRequest,
  getDoctorProfile,
} from '../services/doctor.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const applyDoctorRole = async (req, res, next) => {
  try {
    const doctorInfo = req.body;
    doctorInfo.user_id = Number(req.user.userId);

    const response = await applyForDoctorRole(doctorInfo);

    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getDoctorApplicationHistory = async (req, res, next) => {
  try {
    const { offset, limit } = req.query;
    const response = await getAppliedRoleHistory(req.user.userId, offset, limit);
    return sucessResponse(
      res,
      response.status,
      response.message,
      JSON.parse(response.data),
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const doctorApplicationCancel = async (req, res, next) => {
  try {
    const application_id = req.params.applicationId;

    const response = await cancelApplicationRequest(application_id, req.user.userId);

    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const checkKycStatus = (req, res, next) => {
  try {
    if (req.user.role === 'DOCTOR') {
      return sucessResponse(res, 200, 'VERIFIED');
    }
    return sucessResponse(res, 200, 'NOT_VERIFIED');
  } catch (error) {
    return next(error);
  }
};

export const doctorProfile = async (req, res, next) => {
  try {
    const response = await getDoctorProfile(req.user.userId);
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};
