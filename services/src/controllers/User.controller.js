import { refreshAccessToken, registerUser, loginUser } from '../services/User.services.js';

export const register = async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone_number, password } = req.body;

    const user = await registerUser({ first_name, last_name, email, phone_number, password });
    res.status(201).json({
      message: 'User registered successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await loginUser(email, password);
    res.status(200).json({
      message: 'User logged in successfully',
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
      user: user.user,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    const tokens = await refreshAccessToken(refreshToken);
    res.status(200).json({
      message: 'Access token refreshed successfully',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    next(error);
  }
};
