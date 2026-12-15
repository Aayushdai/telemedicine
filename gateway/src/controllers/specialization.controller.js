import {
  getSpecializations as getSpecializationsService,
  addSpecialization as addSpecializationService,
  updateSpecialization as updateSpecializationService,
  deleteSpecialization as deleteSpecializationService,
} from '../services/specialization.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const getSpecializations = async (req, res, next) => {
  try {
    const response = await getSpecializationsService(req.query);
    return sucessResponse(
      res,
      response.status,
      response.message,
      response.data,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const addSpecialization = async (req, res, next) => {
  try {
    const response = await addSpecializationService(req.body);
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateSpecialization = async (req, res, next) => {
  try {
    const response = await updateSpecializationService({
      ...req.params,
      ...req.body,
    });
    return sucessResponse(res, response.status, response.message, response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deleteSpecialization = async (req, res, next) => {
  try {
    const response = await deleteSpecializationService(req.params);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    return forwardError(error, next);
  }
};
