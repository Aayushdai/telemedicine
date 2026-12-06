import { getHttpStatusInfo } from './statusLookup.js';
export const sucessResponse = (res, statusCode, message, data, pagination) => {
  return res.status(Number(statusCode)).json({
    sucess: true,
    message: message,
    ...(data !== undefined && { data }),
    ...(pagination !== undefined && { pagination }),
  });
};

export const errorResponse = (res, statusCode, reason) => {
  return res.status(Number(statusCode)).json({
    sucess: false,
    message: getHttpStatusInfo(Number(statusCode)).name,
    ...(reason !== undefined && { reason }),
  });
};
