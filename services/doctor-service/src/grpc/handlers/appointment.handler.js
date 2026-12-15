import { getDoctorAppointments, updateAppointmentStatus } from '../../services/doctor.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { toAppointmentDTO } from '../../utils/doctorDto.js';

// Get Doctor Appointments
export const getDoctorAppointmentsHandler = async (call, callback) => {
  try {
    const response = await getDoctorAppointments(call.request);

    return callback(null, {
      appointments: response.appointments.map(toAppointmentDTO),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

// Update Appointment Status
export const updateAppointmentStatusHandler = async (call, callback) => {
  try {
    const response = await updateAppointmentStatus(call.request);

    return callback(null, {
      status: '200',
      message: 'Appointment status updated successfully',
      data: toAppointmentDTO(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
