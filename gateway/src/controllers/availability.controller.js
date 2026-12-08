import { createAvailability } from '../services/availability.service.js';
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
