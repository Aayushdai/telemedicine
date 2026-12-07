import PatientRepository from '../repository/patient.repo.js';
import UserRepository from '../repository/User.repo.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';

// Flattens a PatientProfile (with included User) into the shape the proto expects.
// gRPC drops unknown fields, so a nested `user` object would never reach the gateway.
const toPatientDTO = (patient) => {
  if (!patient) return null;
  const p = patient.toJSON ? patient.toJSON() : patient;
  return {
    id: p.id,
    user_id: p.user_id,
    date_of_birth: p.date_of_birth || '',
    gender: p.gender || '',
    address: p.address || '',
    first_name: p.user?.first_name || '',
    last_name: p.user?.last_name || '',
    email: p.user?.email || '',
    phone_number: p.user?.phone_number || '',
  };
};

export const createPatientProfile = async ({ user_id, date_of_birth, gender, address }) => {
  await PatientRepository.createPatientProfile({ user_id, date_of_birth, gender, address });
  // Re-fetch so the associated User is included
  const patient = await PatientRepository.getPatientProfile(user_id);
  return toPatientDTO(patient);
};

// Throws NOT_FOUND when no profile exists for this user.
export const getPatientProfile = async (userId) => {
  const patient = await PatientRepository.getPatientProfile(userId);
  if (!patient) {
    throw new AppError(5, 'Patient not found');
  }
  return toPatientDTO(patient);
};

export const getUserInfoBatch = async (userIds) => {
  const users = await UserRepository.findUserInfoByIds(userIds);
  return users.map((user) => {
    const userData = user.toJSON();
    return {
      user_id: userData.id,
      full_name: `${userData.first_name} ${userData.last_name}`.trim(),
      gender: userData.patientProfile?.gender || '',
    };
  });
};

// Throws NOT_FOUND when no profile exists for this user.
export const updatePatientProfile = async (userId, { date_of_birth, gender, address }) => {
  const existing = await PatientRepository.getPatientProfile(userId);
  if (!existing) {
    throw new AppError(5, 'Patient not found');
  }

  await PatientRepository.updatePatientProfile(userId, { date_of_birth, gender, address });

  const updated = await PatientRepository.getPatientProfile(userId);
  return toPatientDTO(updated);
};

// Throws NOT_FOUND when no profile was deleted.
export const deletePatientProfile = async (userId) => {
  const deletedRows = await PatientRepository.deletePatientProfile(userId);
  if (!deletedRows) {
    throw new AppError(5, 'Patient not found');
  }
  return deletedRows > 0;
};

export const getAllPatients = async (request) => {
  const { count, rows } = await PatientRepository.getAllPatients(request);
  return {
    data: rows.map(toPatientDTO),
    pagination: createPagination(count, rows, request.limit, request.offset),
  };
};

export const getallPatientsByDoctorId = async (doctorId) => {
  const patients = await PatientRepository.getallPatientsByDoctorId(doctorId);
  return patients.map(toPatientDTO);
};

export const myappointments = async (patientId) => {
  const patient = await PatientRepository.myappointments(patientId);
  return patient;
};

export const checkallappointments = async () => {
  const appointments = await PatientRepository.checkallappointments();
  return appointments;
};

export const selectmyAppointments = async (patientId) => {
  const appointments = await PatientRepository.selectappointment(patientId);
  return appointments;
};
