import { getPackageAvailability } from '../grpc/clients/doctorAvailiability.client.js';
import appointmentRepository from '../repository/appointment.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { UserProfile } from '../models/index.js';
import { initiatePayment } from '../grpc/clients/payment.client.js';

export const bookAppointment = async ({
  patient_id: patientUserId,
  package_id,
  appointment_date,
  start_time,
  end_time,
  reason,
}) => {
  const patientProfile = await UserProfile.findOne({
    where: { user_id: patientUserId },
    attributes: ['id'],
  });

  if (!patientProfile) {
    throw new AppError(5, 'Patient profile not found. Create your profile first');
  }

  // 2. Get dynamically generated availability from Doctor Service.
  const { days, doctorProfileId } = await getPackageAvailability({
    doctorPackageId: package_id,
    offset: 0,
    limit: 100,
  });

  // 3. Find the requested date.
  const day = days.find((d) => d.date === appointment_date);

  if (!day) {
    throw new AppError(5, 'No availability found for this date');
  }

  // 4. Check whether the requested time is one of the
  // dynamically generated package-duration slots.
  const isAvailableInDoctorService = day.available.some(
    (slot) => slot.start_time === start_time && slot.end_time === end_time,
  );

  if (!isAvailableInDoctorService) {
    throw new AppError(9, 'This slot is not available');
  }

  // 5. Create a temporary reservation in the database.
  // The repository locks the doctor row and checks for
  // existing active holds and confirmed appointments.
  const appointment = await appointmentRepository.createAppointmentWithHold({
    patient_id: patientProfile.id,
    doctor_id: doctorProfileId,
    package_id,
    appointment_date,
    start_time,
    end_time,
    reason,
  });

  if (!appointment) {
    throw new AppError(9, 'This appointment slot has already been reserved or booked');
  }

  const payment_response = await initiatePayment(appointment.id, patientUserId);

  const paymentData = JSON.parse(payment_response.data);

  const link = paymentData.payment_url;

  const appointmentData = appointment.toJSON();

  return {
    ...appointmentData,
    paymentLink: link,
  };
};
