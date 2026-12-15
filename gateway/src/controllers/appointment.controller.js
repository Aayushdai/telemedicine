import { getDoctorAppointments } from '../services/appointment.service.js';

import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

// Get appointments belonging to a doctor with pagination and filtering
export const getDoctorAppointmentsController = async (req, res, next) => {
  try {
    const { status, limit, offset } = req.query;
    const response = await getDoctorAppointments({
      userId: req.user.userId,
      status,
      limit,
      offset,
    });

    return sucessResponse(
      res,
      200,
      'Appointments retrieved successfully',
      response.appointments,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

import { getPatientAppointments } from '../services/appointment.service.js';

// Get appointments belonging to a patient with pagination and filtering
export const getPatientAppointmentsController = async (req, res, next) => {
  try {
    const { status, limit, offset } = req.query;
    const response = await getPatientAppointments({
      userId: req.user.userId,
      status,
      limit,
      offset,
    });

    return sucessResponse(
      res,
      200,
      'Appointments retrieved successfully',
      response.appointments,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};
