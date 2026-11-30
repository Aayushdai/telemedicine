import { applyForDoctorRole, getAppliedRoleHistory } from '../services/doctor.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { getGrpcStatusInfo } from '../utils/statusLookup.js';
import { AppError } from '../utils/AppError.js';

export const applyDoctorRole = async (req, res, next) => {
  try {
    const doctorInfo = req.body;
    doctorInfo.user_id = Number(req.user.userId);

    const response = await applyForDoctorRole(doctorInfo);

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

export const getDoctorApplicationHistory = async (req, res, next) => {
  try {
    const { offset, limit } = req.query;
    const response = await getAppliedRoleHistory(req.user.userId, offset, limit);
    return sucessResponse(res, response.status, response.message, JSON.parse(response.data));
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
