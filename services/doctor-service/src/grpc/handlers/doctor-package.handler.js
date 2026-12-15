import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { toDoctorPackageDTO } from '../../utils/doctorDto.js';
import {
  createDoctorPackage,
  deactivateDoctorPackage,
  getApprovedDoctorPackages,
  getDoctorPackageById,
  getDoctorPackages,
  getMyDoctorPackage,
  reviewDoctorPackage,
  updateDoctorPackage,
} from '../../services/doctor.packages.js';
import {
  createPackageReview,
  deletePackageReview,
  getPackageReviewSection,
  updatePackageReview,
} from '../../services/package-review.service.js';

const packageResponse = (status, message, data, pagination) => ({
  status,
  message,
  data: Array.isArray(data) ? data.map(toDoctorPackageDTO) : toDoctorPackageDTO(data),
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
    const response = await getMyDoctorPackage(call.request);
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

export const getDoctorPackageByIdHandler = async (call, callback) => {
  try {
    const response = await getDoctorPackageById(call.request);
    return callback(null, packageResponse(200, 'Doctor package retrieved successfully', response));
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getPackageReviewsHandler = async (call, callback) => {
  try {
    const response = await getPackageReviewSection(call.request);
    return callback(null, {
      status: 200,
      message: 'Package reviews retrieved successfully',
      data: response.data,
      pagination: response.pagination,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const createPackageReviewHandler = async (call, callback) => {
  try {
    const response = await createPackageReview(call.request);
    return callback(null, {
      status: 201,
      message: 'Review submitted successfully',
      data: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const updatePackageReviewHandler = async (call, callback) => {
  try {
    const response = await updatePackageReview(call.request);
    return callback(null, {
      status: 200,
      message: 'Review updated successfully',
      data: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const deletePackageReviewHandler = async (call, callback) => {
  try {
    const response = await deletePackageReview(call.request);
    return callback(null, {
      status: 200,
      message: 'Review deleted successfully',
      data: response,
    });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
