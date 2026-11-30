import { applyDoctorRole, getDoctorRoleApplication } from '../../services/doctor.service.js';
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

export const getDoctorRoleApplicationsHandler = async (call, callback) => {
  try {
    const response = await getDoctorRoleApplication(call.request);

    callback(null, {
      status: 200,
      message: 'GET Doctor Role Applications sucess',
      data: JSON.stringify(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
