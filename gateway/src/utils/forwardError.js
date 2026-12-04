import { AppError } from './AppError.js';
import { getGrpcStatusInfo } from './statusLookup.js';

export const forwardError = (error, next, onGrpcError) => {
  if (error instanceof AppError) {
    return next(error);
  }

  if (typeof error?.code === 'number') {
    onGrpcError?.(error);
    const httpInfo = getGrpcStatusInfo(error.code);
    return next(new AppError(httpInfo.httpCode, error.details));
  }

  return next(error);
};
