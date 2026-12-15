import {
  addDoctorRole,
  getDoctorRoleApplications,
  cancelRoleApplication,
  updateDoctorRoleApplication,
  getAllDoctorApplications as getAllDoctorApplicationsRepo,
  getDoctorApplicationByID as getDoctorApplicationByIDRepo,
} from '../repositories/doctor-application.repository.js';
import { getDoctorProfile } from '../repositories/doctor-profile.repository.js';
import { getUserInfoBatch, getUserProfile } from '../grpc/clients/user.client.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import AppointmentRepository from '../repositories/appointment.repo.js';

export const applyDoctorRole = async (doctorData) => {
  const userProfile = await getUserProfile(doctorData.user_id);
  if (!userProfile.profile_exists) {
    throw new AppError(3, 'Profile Completion is required before applying for a doctor role');
  }
  await addDoctorRole(doctorData);
  return;
};

export const getDoctorRoleApplication = async (reqData) => {
  const { count, rows } = await getDoctorRoleApplications(reqData);
  return {
    data: rows,
    pagination: createPagination(count, rows, reqData.limit, reqData.offset),
  };
};

export const cancelApplication = async (data) => {
  await cancelRoleApplication(data);
  return;
};

export const getDoctorProfiles = async (userId) => {
  const doctorProfile = await getDoctorProfile(userId);
  if (!doctorProfile) {
    throw new AppError(5, 'Doctor Profile Not found');
  }
  const userProfile = await getUserProfile(userId);
  return {
    ...userProfile,
    ...doctorProfile.toJSON(),
  };
};

export const getAllDoctorApplications = async (reqData) => {
  const response = await getAllDoctorApplicationsRepo(reqData);
  const applications = response.rows.map((row) => row.toJSON());
  const userIds = [...new Set(applications.map((application) => application.user_id))];
  const userInfo = userIds.length ? await getUserInfoBatch(userIds) : [];
  const userInfoById = new Map(userInfo.map((user) => [user.user_id, user]));

  return {
    rows: applications.map((application) => {
      const applicant = userInfoById.get(application.user_id);
      if (!applicant) {
        throw new Error(`Applicant user ${application.user_id} was not returned by user-service`);
      }

      return {
        ...application,
        full_name: applicant.full_name,
      };
    }),
    count: response.count,
  };
};

export const getDoctorApplicationByIDService = async (applicationId) =>
  getDoctorApplicationByIDRepo(applicationId);

export const reviewDoctorApplicationService = async (data) => {
  const response = await updateDoctorRoleApplication(data);
  if (response === 0) {
    return 'Application Rejected';
  } else {
    return 'Application Approved';
  }
};

// Get all appointments belonging to a doctor
export const getDoctorAppointments = async ({ doctor_id }) => {
  const doctorId = await getDoctorProfile(doctor_id);
  if (!doctorId) {
    throw new AppError(5, 'Doctor not found');
  }
  const appointments = await AppointmentRepository.getAppointmentsByDoctorId(doctor_id);

  return {
    appointments,
  };
};

// Update appointment status
export const updateAppointmentStatus = async ({ id, doctor_id, status }) => {
  const appointment = await AppointmentRepository.getAppointmentById(id);

  if (!appointment) {
    throw new AppError(5, 'Appointment not found');
  }

  if (Number(appointment.doctor_id) !== Number(doctor_id)) {
    throw new AppError(7, 'You are not authorized to update this appointment');
  }

  const updatedAppointment = await AppointmentRepository.updateAppointment(id, { status });

  return updatedAppointment;
};
