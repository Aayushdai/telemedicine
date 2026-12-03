import grpc from '@grpc/grpc-js';

import {
  createAppointmentHandler,
  getAllAppointmentsHandler,
  getAppointmentByIdHandler,
  updateAppointmentHandler,
  deleteAppointmentHandler,
} from '../../services/appointment.service.js';

import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

const internalError = (error) => ({
  code: grpc.status.INTERNAL,
  message: error.message || 'Internal server error',
});

// const notFound = () => ({
//     code: grpc.status.NOT_FOUND,
//     message: 'Appointment not found',
// });

export const createAppointmentHandlerGRPC = async (call, callback) => {
  try {
    const result = await createAppointmentHandler(call, call.request);
    callback(null, result);
  } catch (error) {
    callback(internalError(error));
  }
};

export const getAppointmentByIdHandlerGRPC = async (call, callback) => {
  try {
    const result = await getAppointmentByIdHandler(call, call.request);
    callback(null, result);
  } catch (error) {
    callback(internalError(error));
  }
};

export const getAllAppointmentsHandlerGRPC = async (call, callback) => {
  try {
    const result = await getAllAppointmentsHandler(call, call.request);

    callback(null, { data: result });
  } catch (error) {
    console.error('Error in getAllAppointmentsHandlerGRPC:', error);
    grpcErrorHandler(error, callback);
  }
};

export const updateAppointmentHandlerGRPC = async (call, callback) => {
  try {
    const result = await updateAppointmentHandler(call, call.request);
    callback(null, result);
  } catch (error) {
    callback(internalError(error));
  }
};

export const deleteAppointmentHandlerGRPC = async (call, callback) => {
  try {
    const result = await deleteAppointmentHandler(call, call.request);
    callback(null, result);
  } catch (error) {
    callback(internalError(error));
  }
};
