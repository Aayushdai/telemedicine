import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { createDoctorAvailability } from '../../services/doctor.availability.js';

export const createDoctorAvailabilityHandler = async (call, callback) => {
  try {
    const { user_id: userId, ...availabilityData } = call.request;
    await createDoctorAvailability(availabilityData, userId);
    return callback(null, { status: 201, message: 'Doctor availability created successfully' });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
