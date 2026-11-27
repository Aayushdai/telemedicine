export const authorizeRoles = (role) => {
  return (req, res, next) => {
    //check if user auntheticated
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required',
      });
    }

    if (req.user.role === role) {
      return next();
    }
    return res.status(403).json({
      message: 'You are not authorized to access this resource',
    });
  };
};
