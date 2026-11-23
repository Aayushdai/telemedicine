export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    //check if user auntheticated
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required',
      });
    }
    //check is roles is permitted
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You are not authorized to access this resource',
      });
    }
    next();
  };
};
