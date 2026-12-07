import {
  createPatientProfile,
  getPatientProfile,
  updatePatientProfile,
  deletePatientProfile,
  getAllPatients,
  getUserInfoBatch,
} from '../../services/patient.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const createPatientProfileHandler = async (call, callback) => {
  try {
    const patient = await createPatientProfile(call.request);
    return callback(null, patient);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getPatientProfileHandler = async (call, callback) => {
  try {
    const patient = await getPatientProfile(call.request.id);
    return callback(null, { patient });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getUserInfoBatchHandler = async (call, callback) => {
  try {
    const users = await getUserInfoBatch(call.request.user_ids);
    return callback(null, { users });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updatePatientProfileHandler = async (call, callback) => {
  try {
    const { id, date_of_birth, gender, address } = call.request;
    const patient = await updatePatientProfile(id, { date_of_birth, gender, address });
    return callback(null, patient);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deletePatientProfileHandler = async (call, callback) => {
  try {
    await deletePatientProfile(call.request.id);
    return callback(null, {
      success: true,
      message: 'Patient profile deleted successfully',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAllPatientsHandler = async (call, callback) => {
  try {
    const response = await getAllPatients(call.request);
    return callback(null, {
      patients: response.data,
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
