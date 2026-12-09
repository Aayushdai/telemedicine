import { AppError } from '../../../../shared/utils/AppError.js';
import { doctorProfileExists } from '../repositories/doctor-profile.repository.js';
import { getDocotorPackageID, getDoctorPackageById } from '../repositories/doctor.packages.js';
import {
  findAvailabilityByDate,
  findOverlappingAvailability,
} from '../repositories/doctor-availability.repository.js';
import DoctorAvailabilityRepository from '../repositories/doctor-availability.repository.js';
import {
  buildPackageAvailabilityPage,
  getAvailabilityDatePage,
} from '../utils/availability-slots.js';

export const createDoctorAvailability = async (availabilityData, userId) => {
  const doctorProfileId = await doctorProfileExists(userId);
  if (!doctorProfileId) {
    throw new AppError(5, 'Doctor profile not found');
  }

  const doctorPackageId = await getDocotorPackageID(doctorProfileId);
  if (!doctorPackageId) {
    throw new AppError(5, 'Doctor package not found');
  }

  if (doctorPackageId != availabilityData.doctor_package_id) {
    throw new AppError(9, 'Doctor package does not belong to the doctor');
  }

  const existingDate = await findAvailabilityByDate({
    doctorProfileId,
    availableDate: availabilityData.available_date,
  });

  if (existingDate) {
    const overlappingAvailability = await findOverlappingAvailability({
      doctorProfileId,
      availableDate: availabilityData.available_date,
      startTime: availabilityData.start_time,
      endTime: availabilityData.end_time,
    });

    if (overlappingAvailability) {
      throw new AppError(6, 'This time overlaps with an existing availability');
    }
  }
  const response = await DoctorAvailabilityRepository.createAvailability({
    ...availabilityData,
    doctor_profile_id: doctorProfileId,
    status: 'AVAILABLE',
  });

  if (!response) {
    throw new AppError(9, 'Failed to create doctor availability');
  }
};

export const deleteAvailability = async (availabilityId, userId) => {
  const doctorProfileId = await doctorProfileExists(userId);
  if (!doctorProfileId) {
    throw new AppError(5, 'Doctor profile not found');
  }

  const availability = await DoctorAvailabilityRepository.getAvailabilityById(
    availabilityId,
    doctorProfileId,
  );
  if (!availability) {
    throw new AppError(5, 'Doctor availability not found');
  }

  const response = await DoctorAvailabilityRepository.deleteAvailability(
    availabilityId,
    doctorProfileId,
  );
  if (!response) {
    throw new AppError(9, 'Failed to delete doctor availability');
  }
};

export const updateAvailability = async (availabilityId, availabilityData, userId) => {
  const doctorProfileId = await doctorProfileExists(userId);
  if (!doctorProfileId) {
    throw new AppError(5, 'Doctor profile not found');
  }

  const availability = await DoctorAvailabilityRepository.getAvailabilityById(
    availabilityId,
    doctorProfileId,
  );
  if (!availability) {
    throw new AppError(5, 'Doctor availability not found');
  }

  const existingDate = await findAvailabilityByDate({
    doctorProfileId,
    availableDate: availabilityData.available_date,
  });

  if (existingDate) {
    const overlappingAvailability = await findOverlappingAvailability({
      doctorProfileId,
      availableDate: availabilityData.available_date,
      startTime: availabilityData.start_time,
      endTime: availabilityData.end_time,
      excludeAvailabilityId: availabilityId,
    });

    if (overlappingAvailability) {
      throw new AppError(6, 'This time overlaps with an existing availability');
    }
  }

  const response = await DoctorAvailabilityRepository.updateAvailability(
    availabilityId,
    availabilityData,
    doctorProfileId,
  );
  if (!response) {
    throw new AppError(9, 'Failed to update doctor availability');
  }
};

export const getPackageAvailability = async ({
  doctor_package_id: requestedPackageId,
  offset,
  limit,
}) => {
  if (!Number.isInteger(Number(requestedPackageId)) || Number(requestedPackageId) <= 0) {
    throw new AppError(3, 'doctor_package_id is required');
  }

  const doctorPackage = await getDoctorPackageById(requestedPackageId);
  if (!doctorPackage) {
    throw new AppError(5, 'Doctor package not found');
  }

  const availabilityDates = await DoctorAvailabilityRepository.getAvailabilityDates(
    doctorPackage.id,
  );
  const page = getAvailabilityDatePage({ availabilityDates, offset, limit });
  const [availabilities, appointments] = page.dates.length
    ? await Promise.all([
        DoctorAvailabilityRepository.getAvailabilitiesForDates(doctorPackage.id, page.dates),
        DoctorAvailabilityRepository.getAppointmentsForDates(doctorPackage.id, page.dates),
      ])
    : [[], []];

  return {
    ...buildPackageAvailabilityPage({
      page,
      availabilities,
      appointments,
      durationMinutes: doctorPackage.duration_minutes,
    }),
    doctorProfileId: doctorPackage.doctor_profile_id,
  };
};
