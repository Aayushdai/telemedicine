import { getPackageAvailability } from '../grpc/clients/doctorAvailiability.client.js';
import appointmentRepository from '../repository/appointment.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { UserProfile } from '../models/index.js';

export const bookAppointment = async ({
  patient_id: patientUserId, // the logged-in user's id (from the gateway token)
  package_id,
  appointment_date,
  start_time,
  end_time,
  reason,
}) => {
  // 0. appointments.patient_id points to patient_profiles.id, not users.id
  const patientProfile = await UserProfile.findOne({
    where: { user_id: patientUserId },
    attributes: ['id'],
  });
  if (!patientProfile) {
    throw new AppError(5, 'Patient profile not found. Create your profile first');
  }

  // 1. Ask doctor-service for this package's availability
  const { days, doctorProfileId } = await getPackageAvailability({
    doctorPackageId: package_id,
    offset: 0,
    limit: 100,
  });

  // 2. Find the requested date
  const day = days.find((d) => d.date === appointment_date);
  if (!day) {
    throw new AppError(5, 'No availability found for this date');
  }

  // 3. Check the requested time slot is free
  const isFree = day.available.some(
    (slot) => slot.start_time === start_time && slot.end_time === end_time,
  );
  if (!isFree) {
    throw new AppError(9, 'This slot is not available');
  }

  // 4. Create the appointment
  return appointmentRepository.createAppointment({
    patient_id: patientProfile.id,
    doctor_id: doctorProfileId,
    package_id,
    appointment_date,
    start_time,
    end_time,
    reason,
    status: 'PENDING',
  });
};
