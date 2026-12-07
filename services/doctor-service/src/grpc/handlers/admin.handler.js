import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { reviewDoctorApplicationService } from '../../services/admin.service.js';
import {
  getSpecializations as getSpecializationsService,
  addSpecialization as addSpecializationService,
  updateSpecialization as updateSpecializationService,
  deleteSpecialization as deleteSpecializationService,
} from '../../services/specialization.service.js';
import {
  getAllDoctorApplications as getAllDoctorApplicationsService,
  getDoctorApplicationByIDService,
} from '../../services/admin.service.js';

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

export const getSpecializationsHandler = async (call, callback) => {
  try {
    const response = await getSpecializationsService(call.request);
    return callback(null, {
      status: '200',
      message: 'Specializations retrieved successfully',
      data: JSON.stringify(response.data),
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const addSpecializationHandler = async (call, callback) => {
  try {
    const response = await addSpecializationService(call.request);
    return callback(null, {
      status: '201',
      message: 'Specialization created successfully',
      data: JSON.stringify(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateSpecializationHandler = async (call, callback) => {
  try {
    const response = await updateSpecializationService(call.request);
    return callback(null, {
      status: '200',
      message: 'Specialization updated successfully',
      data: JSON.stringify(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deleteSpecializationHandler = async (call, callback) => {
  try {
    await deleteSpecializationService(call.request);
    return callback(null, {
      status: '200',
      message: 'Specialization deleted successfully',
      data: '',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
// Get all doctor applications
export const getAllDoctorApplicationHandler = async (call, callback) => {
  try {
    const response = await getAllDoctorApplicationsService(call.request);

    return callback(null, {
      status: '200',
      message: 'Doctor applications retrieved successfully',
      applications: response.rows.map((row) => row.toJSON()),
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

// Get doctor application by ID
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
