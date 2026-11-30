import { errorResponse } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const statusCode = err.statusCode;
    const error = err.error;
    return errorResponse(res, statusCode, error);
  }
  return errorResponse(res, 500, { name: err.name, message: err.message });
};
