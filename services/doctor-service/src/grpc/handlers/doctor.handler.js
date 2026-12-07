import {
  applyDoctorRole,
  getDoctorRoleApplication,
  cancelApplication,
  getDoctorProfiles,
} from '../../services/doctor.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const applyDoctorRoleHandler = async (call, callback) => {
  try {
    await applyDoctorRole(call.request);

    return callback(null, {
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

    return callback(null, {
      status: 200,
      message: 'GET Doctor Role Applications sucess',
      data: JSON.stringify(response.data),
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const cancelApplicationHandler = async (call, callback) => {
  try {
    await cancelApplication(call.request);

    return callback(null, {
      status: 200,
      message: 'Application Request Cancel Sucessfull',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorProfileHandler = async (call, callback) => {
  try {
    const response = await getDoctorProfiles(call.request.userId);
    return callback(null, {
      status: 200,
      message: 'Doctor Profile retrived Sucessfully',
      data: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
