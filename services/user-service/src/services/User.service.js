import UserRepository from '../repository/User.repo.js';

export const getAllUsers = async () => {
  const users = await UserRepository.findAll();
  return users.map((user) => {
    const { password: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword;
  });
};

export const updateUserProfile = async (userId, updateData) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  const updatedUser = await UserRepository.update(userId, updateData);
  const { password: _, ...userWithoutPassword } = updatedUser.toJSON();
  return userWithoutPassword;
};

export const updateUserStatus = async (userId, status) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
  const updatedUser = await UserRepository.updateStatus(userId, status);
  const { password: _, ...userWithoutPassword } = updatedUser.toJSON();
  return userWithoutPassword;
};
