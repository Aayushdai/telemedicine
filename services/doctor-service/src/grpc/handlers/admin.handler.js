import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { toSpecializationDTO } from '../../utils/doctorDto.js';
import {
  getSpecializations as getSpecializationsService,
  addSpecialization as addSpecializationService,
  updateSpecialization as updateSpecializationService,
  deleteSpecialization as deleteSpecializationService,
} from '../../services/specialization.service.js';

export const getSpecializationsHandler = async (call, callback) => {
  try {
    const response = await getSpecializationsService(call.request);
    return callback(null, {
      status: 200,
      message: 'Specializations retrieved successfully',
      data: response.data.map(toSpecializationDTO),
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
      status: 201,
      message: 'Specialization created successfully',
      data: toSpecializationDTO(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateSpecializationHandler = async (call, callback) => {
  try {
    const response = await updateSpecializationService(call.request);
    return callback(null, {
      status: 200,
      message: 'Specialization updated successfully',
      data: toSpecializationDTO(response),
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deleteSpecializationHandler = async (call, callback) => {
  try {
    await deleteSpecializationService(call.request);
    return callback(null, {
      status: 200,
      message: 'Specialization deleted successfully',
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
