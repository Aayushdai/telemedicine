import {
  applyDoctorRole,
  getDoctorRoleApplication,
  cancelApplication,
  getDoctorProfiles,
  getAllDoctorApplications as getAllDoctorApplicationsService,
  getDoctorApplicationByIDService,
  reviewDoctorApplicationService,
  getDoctorAppointments,
} from '../../services/doctor.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { createPagination } from '../../../../../shared/utils/pagination.js';
import { toRoleApplicationDTO } from '../../utils/doctorDto.js';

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
      data: response.data.map(toRoleApplicationDTO),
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

export const getAllDoctorApplicationHandler = async (call, callback) => {
  try {
    const response = await getAllDoctorApplicationsService(call.request);

    return callback(null, {
      status: '200',
      message: 'Doctor applications retrieved successfully',
      applications: response.rows,
      pagination: createPagination(
        response.count,
        response.rows,
        call.request.limit,
        call.request.offset,
      ),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorApplicationByIDHandler = async (call, callback) => {
  try {
    const response = await getDoctorApplicationByIDService(call.request.applicationId);

    return callback(null, {
      status: '200',
      message: 'Doctor application retrieved successfully',
      application: response.toJSON(),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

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

export const getDoctorAppointmentsHandler = async (call, callback) => {
  try {
    const { user_id, status, limit, offset } = call.request;
    const result = await getDoctorAppointments({
      user_id,
      status: status || 'ALL',
      limit: limit || 10,
      offset: offset || 0,
    });

    return callback(null, {
      appointments: result.rows.map((appointment) => appointment.toJSON()),
      pagination: createPagination(result.count, result.rows, limit || 10, offset || 0),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
