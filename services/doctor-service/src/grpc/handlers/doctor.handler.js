import {
  applyDoctorRole,
  getDoctorRoleApplication,
  cancelApplication,
  getDoctorProfiles,
  getAllDoctorApplications as getAllDoctorApplicationsService,
  getDoctorApplicationByIDService,
  reviewDoctorApplicationService,
} from '../../services/doctor.service.js';
import {
  createDoctorAvailability,
  deleteDoctorAvailability,
  getDoctorAvailabilities,
  updateDoctorAvailability,
} from '../../services/doctor-availability.service.js';
import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';

export const applyDoctorRoleHandler = async (call, callback) => {
  try {
    await applyDoctorRole(call.request);

    return callback(null, {
      status: 201,
      message: 'Doctor Role Applied Sucessful',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorRoleApplicationsHandler = async (call, callback) => {
  try {
    const response = await getDoctorRoleApplication(call.request);

    return callback(null, {
      status: 200,
      message: 'GET Doctor Role Applications sucess',
      data: JSON.stringify(response.data),
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const cancelApplicationHandler = async (call, callback) => {
  try {
    await cancelApplication(call.request);

    return callback(null, {
      status: 200,
      message: 'Application Request Cancel Sucessfull',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorProfileHandler = async (call, callback) => {
  try {
    const response = await getDoctorProfiles(call.request.userId);
    return callback(null, {
      status: 200,
      message: 'Doctor Profile retrived Sucessfully',
      data: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getAllDoctorApplicationHandler = async (call, callback) => {
  try {
    const response = await getAllDoctorApplicationsService(call.request);

    return callback(null, {
      status: '200',
      message: 'Doctor applications retrieved successfully',
      applications: response.rows,
      pagination: {
        total: response.count,
        limit: call.request.limit,
        offset: call.request.offset,
        hasNextPage: call.request.offset + call.request.limit < response.count,
        hasPreviousPage: call.request.offset > 0,
      },
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorApplicationByIDHandler = async (call, callback) => {
  try {
    const response = await getDoctorApplicationByIDService(call.request.applicationId);

    return callback(null, {
      status: '200',
      message: 'Doctor application retrieved successfully',
      application: response.toJSON(),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const reviewDoctorApplicationHandler = async (call, callback) => {
  try {
    const response = await reviewDoctorApplicationService(call.request);
    return callback(null, {
      status: 200,
      message: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

const toAvailabilityDTO = (availability) => {
  const value = availability.toJSON ? availability.toJSON() : availability;
  return {
    id: value.id,
    doctor_id: value.doctor_id,
    available_date: value.available_date,
    start_time: value.start_time,
    end_time: value.end_time,
    is_available: value.is_available,
    consultation_fee: String(value.consultation_fee),
  };
};

export const createAvailabilityHandler = async (call, callback) => {
  try {
    const response = await createDoctorAvailability(call.request);
    return callback(null, {
      status: '200',
      message: 'Doctor availability created successfully',
      data: toAvailabilityDTO(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deleteAvailabilityHandler = async (call, callback) => {
  try {
    await deleteDoctorAvailability(call.request.id);
    return callback(null, {
      status: '200',
      message: 'Doctor availability deleted successfully',
      data: { id: call.request.id },
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getMyAvailabilityHandler = async (call, callback) => {
  try {
    const response = await getDoctorAvailabilities(call.request.doctor_id);
    return callback(null, { availabilities: response.map(toAvailabilityDTO) });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateAvailabilityHandler = async (call, callback) => {
  try {
    const { id, ...updateData } = call.request;
    const response = await updateDoctorAvailability(id, updateData);
    return callback(null, {
      status: '200',
      message: 'Doctor availability updated successfully',
      data: toAvailabilityDTO(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
