import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { reviewDoctorApplicationService } from '../../services/admin.service.js';

export const reviewDoctorApplicationHandler = async (call, callback) => {
  try {
    const response = await reviewDoctorApplicationService(call.request);

    return callback(null, {
      status: 200,
      message: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
