import AppointmentRepository from '../repository/appointment.repo.js';
import grpc from '@grpc/grpc-js';
const toAppointmentDTO = (appointment) => {
  if (!appointment) return null;
  const a = appointment.toJSON ? appointment.toJSON() : appointment;
  return {
    id: a.id,
    patient_id: a.patient_id,
    doctor_id: a.doctor_id,
    appointment_date: a.appointment_date || '',
    appointment_time: a.appointment_time || '',
    status: a.status || '',
  };
};

export const createAppointmentHandler = async (call, callback) => {
  const appointment = await AppointmentRepository.createAppointment(call.request);
  callback(null, toAppointmentDTO(appointment));
};

export const getAppointmentByIdHandler = async (call, callback) => {
  const appointment = await AppointmentRepository.getAppointmentById(call.request.id);
  if (!appointment) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: 'Appointment not found',
    });
  }
  callback(null, toAppointmentDTO(appointment));
};

export const getAllAppointmentsHandler = async (call, callback) => {
  const appointments = await AppointmentRepository.getAllAppointments();

  callback(null, {
    appointments: appointments.map(toAppointmentDTO),
  });
};

export const updateAppointmentHandler = async (call, callback) => {
  const { id, appointment_date, start_time, end_time, status } = call.request;
  const updatedAppointment = await AppointmentRepository.updateAppointment(id, {
    appointment_date,
    start_time,
    end_time,
    status,
  });
  if (!updatedAppointment) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: 'Appointment not found',
    });
  }
  callback(null, toAppointmentDTO(updatedAppointment));
};

export const deleteAppointmentHandler = async (call, callback) => {
  const deleted = await AppointmentRepository.deleteAppointment(call.request.id);
  if (!deleted) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: 'Appointment not found',
    });
  }
  callback(null, {
    success: true,
    message: 'Appointment deleted successfully',
  });
};
