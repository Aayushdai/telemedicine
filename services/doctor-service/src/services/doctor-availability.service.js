import DoctorAvailabilityRepository from '../repositories/doctor-availability.repository.js';
import { getDoctorProfile } from '../repositories/doctor-profile.repository.js';
import { AppError } from '../../../../shared/utils/AppError.js';

// Create Doctor Availability
export const createDoctorAvailability = async (availabilityData) => {
  const doctorProfile = await getDoctorProfile(availabilityData.doctor_id);

  if (!doctorProfile) {
    throw new AppError(5, 'Doctor profile not found');
  }

  return await DoctorAvailabilityRepository.createAvailability(availabilityData);
};

// Get Doctor Availability By ID
export const getDoctorAvailabilityById = async (availabilityId) => {
  const availability = await DoctorAvailabilityRepository.getAvailabilityById(availabilityId);

  if (!availability) {
    throw new AppError(5, 'Doctor availability not found');
  }

  return availability;
};

// Get All Doctor Availabilities
export const getAllDoctorAvailabilities = async () => {
  return await DoctorAvailabilityRepository.getAllAvailabilities();
};

export const getDoctorAvailabilities = async (doctorId) => {
  return DoctorAvailabilityRepository.getAvailabilitiesByDoctorId(doctorId);
};

// Update Doctor Availability
export const updateDoctorAvailability = async (availabilityId, updateData) => {
  const updatedAvailability = await DoctorAvailabilityRepository.updateAvailability(
    availabilityId,
    updateData,
  );

  if (!updatedAvailability) {
    throw new AppError(5, 'Doctor availability not found');
  }

  return updatedAvailability;
};

// Delete Doctor Availability
export const deleteDoctorAvailability = async (availabilityId) => {
  const deleted = await DoctorAvailabilityRepository.deleteAvailability(availabilityId);

  if (!deleted) {
    throw new AppError(5, 'Doctor availability not found');
  }

  return deleted;
};
