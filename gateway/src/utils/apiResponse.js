export const sucessResponse = (res, statusCode, message, data) => {
  return res.status(statusCode).json({
    sucess: true,
    message: message,
    ...(data !== undefined && { data }),
  });
};

export const errorResponse = (res, statusCode, message, reason) => {
  return res.status(statusCode).json({
    sucess: false,
    message: message,
    ...(reason !== undefined && { reason }),
  });
};
