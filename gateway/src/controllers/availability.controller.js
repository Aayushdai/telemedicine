import {
  createAvailability,
  deleteAvailability,
  getPackageAvailability,
  updateAvailability,
} from '../services/availability.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const createAvailabilityController = async (req, res, next) => {
  try {
    const response = await createAvailability(req.body, req.user.userId);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deleteAvailabilityController = async (req, res, next) => {
  try {
    const response = await deleteAvailability(req.params.availabilityId, req.user.userId);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateAvailabilityController = async (req, res, next) => {
  try {
    const response = await updateAvailability(req.params.availabilityId, req.body, req.user.userId);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getPackageAvailabilityController = async (req, res, next) => {
  try {
    const response = await getPackageAvailability(
      req.query,
      Number(req.user.userId),
      req.user.role,
    );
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
