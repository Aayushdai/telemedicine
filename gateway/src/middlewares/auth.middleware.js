import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

export const authenticateUser = (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Access Token Missing');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AppError(401, 'Access Token Missing');
    }

    if (!process.env.JWT_SECRET) {
      throw new AppError(500, 'JWT Secret Not Configured');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError(401, { name: error.name, message: error.message }));
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return next(new AppError(401, 'Invalid Token'));
    }

    return next(error);
  }
};
