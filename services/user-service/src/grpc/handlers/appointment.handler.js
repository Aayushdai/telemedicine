import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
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
    const appointments = await getAllAppointments();
    return callback(null, { result: JSON.stringify(appointments) });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
