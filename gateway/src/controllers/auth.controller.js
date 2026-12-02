import {
  registerAccount,
  loginUser,
  refreshAccessToken as refreshAccessTokenService,
  logoutUser as logoutUserService,
} from '../services/auth.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { getGrpcStatusInfo } from '../utils/statusLookup.js';
import { AppError } from '../utils/AppError.js';

export const register = async (req, res, next) => {
  try {
    const response = await registerAccount(req.body);
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (typeof error.code === 'number') {
      const httpInfo = getGrpcStatusInfo(error.code);
      return next(new AppError(httpInfo.httpCode, error.details));
    }

    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const response = await loginUser(email, password);
    const { refreshToken, ...responseData } = response;
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sucessResponse(res, 200, 'User logged in successfully', responseData);
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (typeof error.code === 'number') {
      const httpInfo = getGrpcStatusInfo(error.code);
      return next(new AppError(httpInfo.httpCode, error.details));
    }

    return next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const currentRefreshToken = req.headers.cookie
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith('refreshToken='))
      ?.slice('refreshToken='.length);
    if (!currentRefreshToken) {
      throw new AppError(401, 'Refresh token missing');
    }

    const tokens = await refreshAccessTokenService(currentRefreshToken);
    return sucessResponse(res, 200, 'Access token refreshed successfully', {
      accessToken: tokens.accessToken,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (typeof error.code === 'number') {
      if (error.details === 'Session expired') {
        res.clearCookie('refreshToken', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/api/v1/auth',
        });
      }

      const httpInfo = getGrpcStatusInfo(error.code);
      return next(new AppError(httpInfo.httpCode, error.details));
    }

    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const response = await logoutUserService(req.user.userId);
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
    });
    return sucessResponse(res, response.status, response.message);
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (typeof error.code === 'number') {
      const httpInfo = getGrpcStatusInfo(error.code);
      return next(new AppError(httpInfo.httpCode, error.details));
    }

    return next(error);
  }
};

//
// export const getProfile = async (req, res, next) => {
// try {
// const userId = req.user.userId;
//
// const user = await getUserProfile(userId);
// res.status(200).json({
// message: 'User profile fetched successfully',
// user,
// });
// } catch (error) {
// next(error);
// }
// };
//

//
// export const deleteAccount = async (req, res, next) => {
// try {
// const userId = req.user.userId;
//
// await deleteUserAccount(userId);
// res.status(200).json({
// message: 'User account deleted successfully',
// });
// } catch (error) {
// next(error);
// }
// };
//
// export const getAllUsersProfile = async (req, res, next) => {
// try {
// const users = await getAllUsers();
// res.status(200).json({
// message: 'Users fetched successfully',
// users,
// });
// } catch (error) {
// next(error);
// }
// };
//
// export const updateProfile = async (req, res, next) => {
// try {
// const userId = req.user.userId;
// const updateData = req.body;
//
// const updatedUser = await updateUserProfile(userId, updateData);
// res.status(200).json({
// message: 'User profile updated successfully',
// user: updatedUser,
// });
// } catch (error) {
// next(error);
// }
// };
//
