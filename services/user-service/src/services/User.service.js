import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import { User, UserProfile, UserDeletionRequest } from '../models/index.js';
import UserRepository from '../repository/User.repo.js';
import { revokeUserRefreshTokens } from '../grpc/clients/auth.client.js';

const userProfileDTO = (user) => {
  const data = user.toJSON();
  const { password: _password, userProfile, ...account } = data;

  return {
    ...account,
    first_name: account.first_name || '',
    last_name: account.last_name || '',
    email: account.email || '',
    phone_number: account.phone_number || '',
    role: account.role || '',
    account_status: account.account_status || '',
    user_id: account.id,
    user_profile_id: userProfile?.id || 0,
    date_of_birth: userProfile?.date_of_birth || '',
    gender: userProfile?.gender || '',
    address: userProfile?.address || '',
    profile_exists: Boolean(userProfile),
  };
};

export const getAllUsers = async (request) => {
  const { count, rows } = await UserRepository.findAndCountAll(request);
  return {
    data: rows.map(userProfileDTO),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const getUsersByRole = async (role) => {
  const users = await UserRepository.findUsersByRole(role);
  return {
    user_ids: users.map((user) => user.id),
  };
};

export const getUserProfile = async (userId) => {
  const user = await UserRepository.findById(userId);
  if (!user) {
    throw new AppError(5, 'User not found');
  }
  return userProfileDTO(user);
};

export const createUserProfile = async ({ user_id: userId, date_of_birth, gender, address }) =>
  sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!user) {
      throw new AppError(5, 'User not found');
    }
    const existingProfile = await UserProfile.findOne({
      where: { user_id: userId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existingProfile) {
      throw new AppError(6, 'User profile already exists');
    }

    await UserRepository.createUserProfile(
      userId,
      {
        date_of_birth: date_of_birth || null,
        gender: gender || null,
        address: address || null,
      },
      transaction,
    );

    return userProfileDTO(await UserRepository.findById(userId, { transaction }));
  });

export const updateUserProfile = async (request) =>
  sequelize.transaction(async (transaction) => {
    const {
      user_id: userId,
      first_name,
      has_first_name,
      last_name,
      has_last_name,
      phone_number,
      has_phone_number,
      date_of_birth,
      has_date_of_birth,
      gender,
      has_gender,
      address,
      has_address,
    } = request;

    const accountData = {};
    if (has_first_name) accountData.first_name = first_name;
    if (has_last_name) accountData.last_name = last_name;
    if (has_phone_number) accountData.phone_number = phone_number || null;

    const profileData = {};
    if (has_date_of_birth) profileData.date_of_birth = date_of_birth || null;
    if (has_gender) profileData.gender = gender || null;
    if (has_address) profileData.address = address || null;

    const updatedUser = await UserRepository.updateUserProfile(
      userId,
      accountData,
      profileData,
      transaction,
    );
    if (!updatedUser) {
      throw new AppError(5, 'User not found');
    }
    return userProfileDTO(updatedUser);
  });

export const updateUserStatus = async (userId, status) => {
  const updatedUser = await UserRepository.update(userId, { account_status: status });
  if (!updatedUser) {
    throw new AppError(5, 'User not found');
  }
  if (status === 'SUSPENDED') {
    await revokeUserRefreshTokens(userId);
  }
  return userProfileDTO(updatedUser);
};

export const getUserInfoBatch = async (userIds) => {
  const users = await UserRepository.findUserInfoByIds(userIds);
  return users.map((user) => {
    const userData = user.toJSON();
    return {
      user_id: userData.id,
      full_name: `${userData.first_name} ${userData.last_name}`.trim(),
      gender: userData.userProfile?.gender || '',
    };
  });
};

export const requestAccountDeletion = async (userId) =>
  sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!user) {
      throw new AppError(5, 'User not found');
    }

    const existingRequest = await UserDeletionRequest.findOne({
      where: { user_id: userId, status: 'PENDING' },
      transaction,
    });
    if (existingRequest) {
      throw new AppError(6, 'A deletion request is already pending');
    }

    const deletionRequest = await UserDeletionRequest.create({ user_id: userId }, { transaction });
    return {
      request_id: deletionRequest.id,
      status: deletionRequest.status,
      message: 'Account deletion request submitted for admin review',
    };
  });

export const getAccountDeletionRequests = async ({ limit, offset, status }) => {
  const { count, rows } = await UserDeletionRequest.findAndCountAll({
    where: status ? { status } : undefined,
    include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return {
    requests: rows.map((request) => {
      const data = request.toJSON();
      const { user, ...requestData } = data;
      return {
        id: requestData.id,
        user_id: requestData.user_id,
        user_name: `${user.first_name} ${user.last_name}`.trim(),
        email: user.email,
        status: requestData.status,
        rejection_reason: requestData.rejection_reason || '',
        created_at: requestData.createdAt?.toISOString() || '',
        reviewed_at: requestData.reviewed_at?.toISOString() || '',
        reviewed_by: requestData.reviewed_by || 0,
      };
    }),
    pagination: createPagination(count, rows, limit, offset),
  };
};

export const reviewAccountDeletion = async ({
  request_id: requestId,
  admin_id: adminId,
  decision,
  rejection_reason: rejectionReason,
}) =>
  sequelize.transaction(async (transaction) => {
    if (!['APPROVED', 'REJECTED'].includes(decision)) {
      throw new AppError(3, 'Decision must be APPROVED or REJECTED');
    }

    const deletionRequest = await UserDeletionRequest.findByPk(requestId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!deletionRequest) {
      throw new AppError(5, 'Account deletion request not found');
    }
    if (deletionRequest.status !== 'PENDING') {
      throw new AppError(6, 'Account deletion request has already been reviewed');
    }

    if (decision === 'REJECTED') {
      await deletionRequest.update(
        {
          status: 'REJECTED',
          rejection_reason: rejectionReason,
          reviewed_by: adminId,
          reviewed_at: new Date(),
        },
        { transaction },
      );
      return {
        status: 'REJECTED',
        message: 'Account deletion request rejected',
      };
    }

    const { user_id: userId } = deletionRequest;
    const replacements = { userId };
    const queryOptions = { replacements, transaction };

    await sequelize.query(
      `DELETE FROM appointments
       WHERE patient_id IN (SELECT id FROM patient_profiles WHERE user_id = :userId)
          OR doctor_id IN (SELECT id FROM doctor_profiles WHERE user_id = :userId)`,
      queryOptions,
    );
    // This model has no migration yet, so delete from its table only when present.
    const [availabilityTables] = await sequelize.query(
      `SELECT TABLE_NAME FROM information_schema.tables
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'doctor_availabilities'`,
      { transaction },
    );
    if (availabilityTables.length) {
      await sequelize.query(
        'DELETE FROM doctor_availabilities WHERE doctor_id IN (SELECT id FROM doctor_profiles WHERE user_id = :userId)',
        queryOptions,
      );
    }
    await sequelize.query(
      'DELETE FROM doctor_packages WHERE doctor_profile_id IN (SELECT id FROM doctor_profiles WHERE user_id = :userId)',
      queryOptions,
    );
    await sequelize.query('DELETE FROM doctor_applications WHERE user_id = :userId', queryOptions);
    await sequelize.query('DELETE FROM doctor_profiles WHERE user_id = :userId', queryOptions);
    await sequelize.query('DELETE FROM patient_profiles WHERE user_id = :userId', queryOptions);

    const deletedUsers = await User.destroy({ where: { id: userId }, transaction });
    if (!deletedUsers) {
      throw new AppError(5, 'User not found');
    }

    return {
      status: 'APPROVED',
      message: 'User account and associated data deleted',
    };
  });

// export const seeallappointment = async (doctorId) => {
//   const appointments = await AppointmentRepository.findAllByDoctorId(doctorId);
//   return { appointments };
// };

// export const selectappointment = async (id, patientId, status, reason) => {
//   const appointment = await AppointmentRepository.findById(id);
//   if (!appointment) {
//     throw new AppError(5, 'Appointment not found');
//   }
//   if (appointment.patient_id && appointment.patient_id !== patientId) {
//     throw new AppError(6, 'Appointment is already booked by another patient');
//   }
//   const updatedAppointment = await AppointmentRepository.update(id, { patient_id: patientId, status, reason });
//   return { appointment: updatedAppointment };
// };

// export const myappointment = async (patientId) => {
//   const appointments = await AppointmentRepository.findAllByPatientId(patientId);
//   return { appointments };
// };

// export const cancelmyappointment = async (id, patientId, cancellationReason) => {
//   const appointment = await AppointmentRepository.findById(id);
//   if (!appointment) {
//     throw new AppError(5, 'Appointment not found');
//   }
//   if (appointment.patient_id !== patientId) {
//     throw new AppError(6, 'Appointment is not booked by this patient');
//   }
//   const updatedAppointment = await AppointmentRepository.update(id, { status: 'CANCELLED', cancellation_reason: cancellationReason });
//   return { appointment: updatedAppointment };
// };
