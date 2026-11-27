import { applyDoctorRole } from '../../services/doctor.service.js';
import { AppError } from '../../utils/AppError.js';
import { grpcErrorHandler } from '../../utils/grpcErrorHandler.js';

export const applyDoctorRoleHandler = async (call, callback) => {
  try {
    await applyDoctorRole(call.request);

    callback(null, {
      status: 201,
      message: 'Doctor Role Applied Sucessful',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
