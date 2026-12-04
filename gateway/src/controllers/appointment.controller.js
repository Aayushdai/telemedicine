import { createAppointment, getAppointmentsByUserId } from '../services/appointment.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
// import { getGrpcStatusInfo } from '../utils/statusLookup.js';
import { AppError } from '../utils/AppError.js';

export const createnewAppointment = async (req, res, next) => {
  try {
    const appointmentData = req.body;
    appointmentData.user_id = Number(req.user.userId);
    if (!appointmentData.doctor_id || !appointmentData.appointment_time) {
      throw new AppError(400, 'doctor_id and appointment_time are required');
    }
    const appointment = await createAppointment(appointmentData);
    res.status(201).json(sucessResponse('Appointment created successfully', appointment));
  } catch (error) {
    next(error);
  }
};

export const getAppointmentsByUserIdController = async (req, res, next) => {
  try {
    const userId = Number(req.user.userId);

    const appointments = await getAppointmentsByUserId(userId);

    return sucessResponse(res, 200, 'Appointments retrieved successfully', appointments);
  } catch (error) {
    console.error('Error in getAppointmentsByUserIdController:', error);
    next(error);
  }
};
