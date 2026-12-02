import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { updateApplicationService } from '../../services/admin.service.js';

export const updateApplicaionHandler = async (call, callback) => {
  try {
    const response = await updateApplicationService(call.request);
    return callback(null, {
      status: response.status,
      message: response.message,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
