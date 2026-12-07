import UserRepository from '../repository/User.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';

export const getAllUsers = async (request) => {
  const { count, rows } = await UserRepository.findAndCountAll(request);
  const users = rows.map((user) => {
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  });
  return {
    data: users,
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const getUserById = async (userId) => {
  const user = await UserRepository.findById(userId);

  if (!user) {
    throw new AppError(5, 'User not found');
  }

  const { password: _, ...userWithoutPassword } = user.toJSON();

  return userWithoutPassword;
};

export const updateUserProfile = async (userId, updateData) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new AppError(5, 'User not found');
  }
  const updatedUser = await UserRepository.update(userId, updateData);
  const { password: _, ...userWithoutPassword } = updatedUser.toJSON();
  return userWithoutPassword;
};

export const updateUserStatus = async (userId, status) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new AppError(5, 'User not found');
  }
  const updatedUser = await UserRepository.updateStatus(userId, status);
  const { password: _, ...userWithoutPassword } = updatedUser.toJSON();
  return userWithoutPassword;
};
