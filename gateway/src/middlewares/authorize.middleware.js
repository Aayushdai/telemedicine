import { errorResponse } from '../utils/apiResponse.js';
export const authorizeRoles = (role) => {
  return (req, res, next) => {
    //check if user auntheticated
    if (!req.user) {
      return errorResponse(res, 401, 'Authentication required');
    }

    const allowedRoles = Array.isArray(role) ? role : [role];
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }
    return errorResponse(res, 403, 'Your are not authorized to access this resouce');
  };
};
