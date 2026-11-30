import {
  CreatePatientProfile,
  GetAllPatients,
  GetPatientProfile,
  updatePatientProfile,
  DeletePatientProfile,
  createAppointmentService,
  getMyAppointments,
} from '../services/patient.service.js';

export const createProfile = async (req, res) => {
  try {
    const patientData = req.body;
    const response = await CreatePatientProfile(patientData);
    return res.status(201).json({
      status: 'success',
      message: 'Patient profile created successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to create patient profile',
      details: error.details || error.message,
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    // /myprofile has no :id param — use the logged-in user's id from the JWT
    const patientId = req.user.userId;
    const response = await GetPatientProfile(patientId);
    return res.status(200).json({
      status: 'success',
      message: 'Patient profile retrieved successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to retrieve patient profile',
      details: error.details || error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const patientId = req.params.id;
    const updateData = req.body;
    const response = await updatePatientProfile(patientId, updateData);
    return res.status(200).json({
      status: 'success',
      message: 'Patient profile updated successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to update patient profile',
      details: error.details || error.message,
    });
  }
};

export const deleteProfile = async (req, res) => {
  try {
    const patientId = req.params.id;
    const response = await DeletePatientProfile(patientId);
    return res.status(200).json({
      status: 'success',
      message: 'Patient profile deleted successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to delete patient profile',
      details: error.details || error.message,
    });
  }
};

export const getAllPatientProfiles = async (_req, res) => {
  try {
    const response = await GetAllPatients();
    return res.status(200).json({
      status: 'success',
      message: 'All patient profiles retrieved successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to retrieve patient profiles',
      details: error.details || error.message,
    });
  }
};

export const createAppointment = async (req, res) => {
  try {
    const appointmentData = req.body;
    const response = await createAppointmentService(appointmentData);
    return res.status(201).json({
      status: 'success',
      message: 'Appointment created successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to create appointment',
      details: error.details || error.message,
    });
  }
};

export const getAppointment = async (req, res) => {
  try {
    const patientId = req.user.userId;
    const response = await getMyAppointments(patientId);
    return res.status(200).json({
      status: 'success',
      message: 'Appointments retrieved successfully',
      data: response,
    });
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to retrieve appointments',
      details: error.details || error.message,
    });
  }
};
