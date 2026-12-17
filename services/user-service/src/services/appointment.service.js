import AppointmentRepository from '../repository/appointment.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import logger from '../../../../shared/utils/logger.js';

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

export const createAppointment = async (appointmentData) => {
  const appointment = await AppointmentRepository.createAppointment(appointmentData);

  logger.info('Appointment created successfully', {
    appointmentId: appointment.id,
    patientId: appointment.patient_id,
    doctorId: appointment.doctor_id,
  });

  return toAppointmentDTO(appointment);
};

export const getAppointmentById = async (appointmentId) => {
  const appointment = await AppointmentRepository.getAppointmentById(appointmentId);

  if (!appointment) {
    throw new AppError(5, 'Appointment not found');
  }

  logger.info('Appointment retrieved successfully', {
    appointmentId,
  });

  return toAppointmentDTO(appointment);
};

export const getAllAppointments = async (request) => {
  const { count, rows } = await AppointmentRepository.getAllAppointments(request);

  logger.info('All appointments retrieved successfully', {
    resultCount: rows.length,
    totalCount: count,
  });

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

  logger.info('Patient appointments retrieved successfully', {
    userId: user_id,
    status: status || 'ALL',
    resultCount: result.rows.length,
    totalCount: result.count,
  });

  return {
    data: result.rows.map(toAppointmentDTO),
    pagination: createPagination(result.count, result.rows, limit, offset),
  };
};
