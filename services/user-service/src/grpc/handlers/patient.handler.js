import grpc from '@grpc/grpc-js';

import {
  createPatientProfile,
  getPatientProfile,
  updatePatientProfile,
  deletePatientProfile,
  getAllPatients,
  getUserInfoBatch,
} from '../../services/patient.service.js';

const internalError = (error) => ({
  code: grpc.status.INTERNAL,
  message: error.message || 'Internal server error',
});

const notFound = () => ({
  code: grpc.status.NOT_FOUND,
  message: 'Patient not found',
});

export const createPatientProfileHandler = async (call, callback) => {
  try {
    const patient = await createPatientProfile(call.request);
    callback(null, patient);
  } catch (error) {
    console.error('Create patient profile error:', error);
    callback(internalError(error));
  }
};

export const getPatientProfileHandler = async (call, callback) => {
  try {
    const patient = await getPatientProfile(call.request.id);
    if (!patient) return callback(notFound());
    callback(null, { patient });
  } catch (error) {
    console.error('Get patient profile error:', error);
    callback(internalError(error));
  }
};

export const getUserInfoBatchHandler = async (call, callback) => {
  try {
    const users = await getUserInfoBatch(call.request.user_ids);
    callback(null, { users });
  } catch (error) {
    console.error('Get user info batch error:', error);
    callback(internalError(error));
  }
};

export const updatePatientProfileHandler = async (call, callback) => {
  try {
    const { id, date_of_birth, gender, address } = call.request;
    const patient = await updatePatientProfile(id, { date_of_birth, gender, address });
    if (!patient) return callback(notFound());
    callback(null, patient);
  } catch (error) {
    console.error('Update patient profile error:', error);
    callback(internalError(error));
  }
};

export const deletePatientProfileHandler = async (call, callback) => {
  try {
    const deleted = await deletePatientProfile(call.request.id);
    if (!deleted) return callback(notFound());
    callback(null, {
      success: true,
      message: 'Patient profile deleted successfully',
    });
  } catch (error) {
    console.error('Delete patient profile error:', error);
    callback(internalError(error));
  }
};

export const getAllPatientsHandler = async (call, callback) => {
  try {
    const patients = await getAllPatients();
    callback(null, { patients });
  } catch (error) {
    console.error('Get all patients error:', error);
    callback(internalError(error));
  }
};
