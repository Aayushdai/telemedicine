import { STATUS_CODES } from '../constants/statusCode.js';
import { GRPC_TO_HTTP, HTTP_TO_GRPC } from '../constants/statusMapping.js';

export const getGrpcStatusInfo = (code) => ({
  code,
  name: STATUS_CODES.GRPC[code] ?? 'UNKNOWN',
  httpCode: GRPC_TO_HTTP[code] ?? 500,
  httpName: STATUS_CODES.HTTP[GRPC_TO_HTTP[code]] ?? 'INTERNAL_SERVER_ERROR',
});

export const getHttpStatusInfo = (code) => ({
  code,
  name: STATUS_CODES.HTTP[code] ?? 'UNKNOWN',
  grpcCode: HTTP_TO_GRPC[code] ?? 13,
  grpcName: STATUS_CODES.GRPC[HTTP_TO_GRPC[code]] ?? 'INTERNAL',
});
