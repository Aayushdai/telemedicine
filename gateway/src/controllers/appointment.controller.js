import { createAppointment, getAppointmentsByUserId } from '../services/appointment.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const createnewAppointment = async (req, res, next) => {
  try {
    const appointmentData = { ...req.body, user_id: Number(req.user.userId) };
    const appointment = await createAppointment(appointmentData);
    return sucessResponse(res, 201, 'Appointment created successfully', appointment);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getAppointmentsByUserIdController = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId);

    const response = await getAppointmentsByUserId(userId);

    return sucessResponse(
      res,
      200,
      'Appointments retrieved successfully',
      JSON.parse(response.result),
    );
  } catch (error) {
    return forwardError(error, next);
  }
};
