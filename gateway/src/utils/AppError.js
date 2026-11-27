import { getGrpcStatusInfo } from './statusLookup.js';
export class AppError extends Error {
  constructor(statusCode, error) {
    super(getGrpcStatusInfo(statusCode).httpName);

    this.statusCode = statusCode;

    if (error !== undefined) {
      this.error = error;
    }

    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
