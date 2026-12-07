import {
  createDoctorPackage as createDoctorPackageService,
  deactivateDoctorPackage as deactivateDoctorPackageService,
  getApprovedDoctorPackages as getApprovedDoctorPackagesService,
  getDoctorPackages as getDoctorPackagesService,
  getMyDoctorPackage as getMyDoctorPackageService,
  reviewDoctorPackage as reviewDoctorPackageService,
  updateDoctorPackage as updateDoctorPackageService,
} from '../services/doctor-package.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

const parsedData = (response) => JSON.parse(response.data);

export const createDoctorPackage = async (req, res, next) => {
  try {
    const response = await createDoctorPackageService({
      ...req.body,
      user_id: Number(req.user.userId),
    });
    return sucessResponse(res, response.status, response.message, parsedData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getMyDoctorPackage = async (req, res, next) => {
  try {
    const response = await getMyDoctorPackageService(Number(req.user.userId));
    return sucessResponse(res, response.status, response.message, parsedData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const updateDoctorPackage = async (req, res, next) => {
  try {
    const response = await updateDoctorPackageService({
      ...req.body,
      user_id: Number(req.user.userId),
    });
    return sucessResponse(res, response.status, response.message, parsedData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const deactivateDoctorPackage = async (req, res, next) => {
  try {
    const response = await deactivateDoctorPackageService(Number(req.user.userId));
    return sucessResponse(res, response.status, response.message, parsedData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getDoctorPackages = async (req, res, next) => {
  try {
    const response = await getDoctorPackagesService(req.query);
    return sucessResponse(
      res,
      response.status,
      response.message,
      parsedData(response),
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const reviewDoctorPackage = async (req, res, next) => {
  try {
    const response = await reviewDoctorPackageService({
      package_id: req.params.packageId,
      status: req.body.status,
      rejection_reason: req.body.rejection_reason ?? '',
    });
    return sucessResponse(res, response.status, response.message, parsedData(response));
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getApprovedDoctorPackages = async (req, res, next) => {
  try {
    const response = await getApprovedDoctorPackagesService(req.query);
    return sucessResponse(
      res,
      response.status,
      response.message,
      parsedData(response),
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};
