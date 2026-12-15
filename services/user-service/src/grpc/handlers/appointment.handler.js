import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  getPatientAppointments,
} from '../../services/appointment.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const createAppointmentHandlerGRPC = async (call, callback) => {
  try {
    const appointment = await createAppointment(call.request);
    return callback(null, appointment);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAppointmentInfoHandlerGRPC = async (call, callback) => {
  try {
    const appointment = await getAppointmentById(call.request.appointment_id);
    return callback(null, appointment);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAllAppointmentsHandlerGRPC = async (call, callback) => {
  try {
    const response = await getAllAppointments(call.request);
    return callback(null, {
      result: JSON.stringify(response.data),
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getPatientAppointmentsHandler = async (call, callback) => {
  try {
    const { user_id, status, limit, offset } = call.request;
    const result = await getPatientAppointments({
      user_id,
      status: status || 'ALL',
      limit: limit || 10,
      offset: offset || 0,
    });

    return callback(null, {
      appointments: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
