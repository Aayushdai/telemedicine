import {
  CreatePatientProfile,
  GetAllPatients,
  GetPatientProfile,
  updatePatientProfile,
  DeletePatientProfile,
  createAppointmentService,
  getMyAppointments,
} from '../services/patient.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const createProfile = async (req, res, next) => {
  try {
    const patientData = req.body;
    const response = await CreatePatientProfile(patientData);
    return sucessResponse(res, 201, 'Patient profile created successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const patientId = req.user.userId;
    const response = await GetPatientProfile(patientId);
    return sucessResponse(res, 200, 'Patient profile retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const patientId = req.params.id;
    const updateData = req.body;
    const response = await updatePatientProfile(patientId, updateData);
    return sucessResponse(res, 200, 'Patient profile updated successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deleteProfile = async (req, res, next) => {
  try {
    const patientId = req.params.id;
    const response = await DeletePatientProfile(patientId);
    return sucessResponse(res, 200, 'Patient profile deleted successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getAllPatientProfiles = async (req, res, next) => {
  try {
    const response = await GetAllPatients(req.query.offset, req.query.limit);
    return sucessResponse(
      res,
      200,
      'All patient profiles retrieved successfully',
      response.patients,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const createAppointment = async (req, res, next) => {
  try {
    const appointmentData = req.body;
    const response = await createAppointmentService(appointmentData);
    return sucessResponse(res, 201, 'Appointment created successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getAppointment = async (req, res, next) => {
  try {
    const patientId = req.user.userId;
    const response = await getMyAppointments(patientId);
    return sucessResponse(res, 200, 'Appointments retrieved successfully', response);
  } catch (error) {
    return forwardError(error, next);
  }
};
