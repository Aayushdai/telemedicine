import { AppError } from '../../../../shared/utils/AppError.js';
import getUpcomingAppointmentsRepo from '../repositories/appointment.repository.js';

export const getUpcomingAppointments = async (request) => {
  const { from_datetime, to_datetime } = request;

  if (!from_datetime || !to_datetime) {
    throw new AppError(3, 'from_datetime and to_datetime are required');
  }

  if (new Date(from_datetime) >= new Date(to_datetime)) {
    throw new AppError(3, 'Invalid appointment datetime range');
  }

  return await getUpcomingAppointmentsRepo({ from_datetime, to_datetime });
};
