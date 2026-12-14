import grpc from '@grpc/grpc-js';
import { AppError } from './AppError.js';

export const grpcErrorHandler = (err, callback) => {
  if (err instanceof AppError) {
    return callback({
      code: err.statusCode,
      message: err.message,
    });
  }

  if (typeof err?.code === 'number') {
    return callback({
      code: err.code,
      message: err.details || err.message || 'Internal server error',
    });
  }

  return callback({
    code: grpc.status.INTERNAL,
    message: err?.message || 'Internal server error',
  });
};
