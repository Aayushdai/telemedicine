import AppointmentRepository from '../repository/appointment.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import notificationClient from '../grpc/clients/notification.client.js';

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
  };
};
const sendNotification = (request) =>
  new Promise((resolve, reject) => {
    notificationClient.createNotification(request, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });

export const createAppointment = async (appointmentData) => {
  const appointment = await AppointmentRepository.createAppointment(appointmentData);

  return toAppointmentDTO(appointment);
};

export const getAppointmentById = async (appointmentId) => {
  const appointment = await AppointmentRepository.getAppointmentById(appointmentId);
  if (!appointment) {
    throw new AppError(5, 'Appointment not found');
  }
  return toAppointmentDTO(appointment);
};

export const getAllAppointments = async (request) => {
  const { count, rows } = await AppointmentRepository.getAllAppointments(request);
  return {
    data: rows.map(toAppointmentDTO),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const getPatientAppointments = async ({ user_id, status, limit, offset }) => {
  const result = await AppointmentRepository.getAppointmentsByPatientId(user_id, {
    status,
    limit,
    offset,
  });

  return {
    data: result.rows.map(toAppointmentDTO),
    pagination: createPagination(result.count, result.rows, limit, offset),
  };
};
