export class AppError extends Error {
  constructor(statusCode, message, error) {
    super(message);

    this.statusCode = statusCode;

    if (error !== undefined) {
      this.error = error;
    }

    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
