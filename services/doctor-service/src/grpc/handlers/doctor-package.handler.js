import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import {
  createDoctorPackage,
  deactivateDoctorPackage,
  getApprovedDoctorPackages,
  getDoctorPackages,
  getMyDoctorPackage,
  reviewDoctorPackage,
  updateDoctorPackage,
} from '../../services/doctor.packages.js';

const packageResponse = (status, message, data, pagination) => ({
  status: String(status),
  message,
  data: JSON.stringify(data),
  ...(pagination !== undefined && { pagination }),
});

export const createDoctorPackageHandler = async (call, callback) => {
  try {
    const response = await createDoctorPackage(call.request);
    return callback(null, packageResponse(201, 'Doctor package submitted for review', response));
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getMyDoctorPackageHandler = async (call, callback) => {
  try {
    const response = await getMyDoctorPackage(call.request.user_id);
    return callback(null, packageResponse(200, 'Doctor package retrieved successfully', response));
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updateDoctorPackageHandler = async (call, callback) => {
  try {
    const response = await updateDoctorPackage(call.request);
    return callback(
      null,
      packageResponse(200, 'Doctor package updated and submitted for review', response),
    );
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deactivateDoctorPackageHandler = async (call, callback) => {
  try {
    const response = await deactivateDoctorPackage(call.request.user_id);
    return callback(
      null,
      packageResponse(200, 'Doctor package deactivated successfully', response),
    );
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getDoctorPackagesHandler = async (call, callback) => {
  try {
    const response = await getDoctorPackages(call.request);
    return callback(
      null,
      packageResponse(
        200,
        'Doctor packages retrieved successfully',
        response.data,
        response.pagination,
      ),
    );
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const reviewDoctorPackageHandler = async (call, callback) => {
  try {
    const response = await reviewDoctorPackage(call.request);
    return callback(null, packageResponse(200, 'Doctor package review completed', response));
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getApprovedDoctorPackagesHandler = async (call, callback) => {
  try {
    const response = await getApprovedDoctorPackages(call.request);
    return callback(
      null,
      packageResponse(
        200,
        'Approved doctor packages retrieved successfully',
        response.data,
        response.pagination,
      ),
    );
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
