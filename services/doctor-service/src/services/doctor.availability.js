import { AppError } from '../../../../shared/utils/AppError.js';
import { doctorProfileExists } from '../repositories/doctor-profile.repository.js';
import { getDocotorPackageID } from '../repositories/doctor.packages.js';
import {
  findAvailabilityByDate,
  findOverlappingAvailability,
} from '../repositories/doctor-availability.repository.js';
import DoctorAvailabilityRepository from '../repositories/doctor-availability.repository.js';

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
      throw new AppError(409, 'This time overlaps with an existing availability');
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
