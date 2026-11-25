import { errorResponse } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const statusCode = err.statusCode;
    const message = err.message;
    const error = err.error;
    return errorResponse(res, statusCode, message, error);
  }
  return errorResponse(res, 500, 'something went wrong');
};
