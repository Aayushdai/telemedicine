import { getDoctorAppointments, updateAppointmentStatus } from '../../services/doctor.service.js';

import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

const toAppointmentDTO = (appointment) => {
  if (!appointment) return null;

  const a = appointment.toJSON ? appointment.toJSON() : appointment;

  return {
    id: a.id,
    patient_id: a.patient_id,
    doctor_id: a.doctor_id,
    appointment_date: a.appointment_date || '',
    start_time: a.start_time || '',
    end_time: a.end_time || '',
    reason: a.reason || '',
    status: a.status || '',
    cancellation_reason: a.cancellation_reason || '',
  };
};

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
