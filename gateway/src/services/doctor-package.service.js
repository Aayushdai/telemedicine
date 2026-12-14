import doctorPackageClient from '../grpc/clients/doctorPackage.client.js';
import packageReviewClient from '../grpc/clients/packageReview.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const createDoctorPackage = (packageData) =>
  callGrpc(doctorPackageClient, 'createDoctorPackage', packageData);

export const getMyDoctorPackage = (user_id, { offset = 0, limit = 10 } = {}) =>
  callGrpc(doctorPackageClient, 'getMyDoctorPackage', {
    user_id,
    offset: Number(offset),
    limit: Number(limit),
  });

export const getDoctorPackageById = ({ package_id }) =>
  callGrpc(doctorPackageClient, 'getDoctorPackageById', {
    package_id: Number(package_id),
  });

export const getPackageReviews = ({ package_id, offset = 0, limit = 10 }) =>
  callGrpc(packageReviewClient, 'getPackageReviews', {
    package_id: Number(package_id),
    offset: Number(offset),
    limit: Number(limit),
  });

export const updateDoctorPackage = (packageData) =>
  callGrpc(doctorPackageClient, 'updateDoctorPackage', packageData);

export const deactivateDoctorPackage = (user_id) =>
  callGrpc(doctorPackageClient, 'deactivateDoctorPackage', { user_id });

export const getDoctorPackages = (query) =>
  callGrpc(doctorPackageClient, 'getDoctorPackages', query);

export const reviewDoctorPackage = (data) =>
  callGrpc(doctorPackageClient, 'reviewDoctorPackage', data);

export const getApprovedDoctorPackages = (query) =>
  callGrpc(doctorPackageClient, 'getApprovedDoctorPackages', query);
