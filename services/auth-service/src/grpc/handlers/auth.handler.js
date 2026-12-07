import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  revokeUserRefreshTokens,
} from '../../services/User.services.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const registerUserHandler = async (call, callback) => {
  try {
    const userData = call.request;
    await registerUser(userData);

    return callback(null, {
      status: 201,
      message: 'User registered successfully',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const loginUserHandler = async (call, callback) => {
  try {
    const { email, password } = call.request;
    const user = await loginUser(email, password);
    callback(null, {
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
      user: {
        id: user.user.id,
        first_name: user.user.first_name,
        last_name: user.user.last_name,
        email: user.user.email,
        phone_number: user.user.phone_number ?? '',
        role: user.user.role,
      },
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const refreshAccessTokenHandler = async (call, callback) => {
  try {
    const tokens = await refreshAccessToken(call.request.refreshToken);
    return callback(null, tokens);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const logoutUserHandler = async (call, callback) => {
  try {
    await logoutUser(call.request.userId);
    return callback(null, {
      status: 204,
      message: 'User logged out successfully',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const revokeUserRefreshTokensHandler = async (call, callback) => {
  try {
    await revokeUserRefreshTokens(call.request.userId);
    return callback(null, {
      status: 204,
      message: 'User refresh tokens revoked successfully',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
