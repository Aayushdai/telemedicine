import { getDoctorAppointments, updateAppointmentStatus } from '../services/appointment.service.js';

import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

// Get appointments belonging to a doctor
export const getDoctorAppointmentsController = async (req, res, next) => {
  try {
    const response = await getDoctorAppointments(req.user.doctorId);

    return sucessResponse(res, 200, 'Appointments retrieved successfully', response.appointments);
  } catch (error) {
    return forwardError(error, next);
  }
};

// Update appointment status
export const updateAppointmentStatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const response = await updateAppointmentStatus(id, req.user.doctorId, status);

    return sucessResponse(res, 200, 'Appointment status updated successfully', response.data);
  } catch (error) {
    return forwardError(error, next);
  }
};
