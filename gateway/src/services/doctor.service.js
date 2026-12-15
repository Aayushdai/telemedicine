import doctorClient from '../grpc/clients/doctor.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const applyForDoctorRole = (doctorData) =>
  callGrpc(doctorClient, 'createDoctorProfile', doctorData);

export const getAppliedRoleHistory = (userId, offset, limit) =>
  callGrpc(doctorClient, 'getDoctorRoleApplicationHistory', { userId, offset, limit });

export const cancelApplicationRequest = (applicationId, user_id) =>
  callGrpc(doctorClient, 'cancelApplicationRequest', { user_id, applicationId });

export const getDoctorProfile = (userId) => callGrpc(doctorClient, 'getDoctorProfile', { userId });

export const getDoctorApplicationByID = async (applicationId) => {
  const response = await callGrpc(doctorClient, 'getDoctorApplicationByID', { applicationId });
  return response.application;
};

export const getAllDoctorApplication = (offset, limit, kyc_status = '') =>
  callGrpc(doctorClient, 'getAllDoctorApplication', { offset, limit, kyc_status });

export const reviewDoctorApplication = (data) =>
  callGrpc(doctorClient, 'reviewDoctorApplication', data);

export const getMyAvailability = (doctorId) =>
  callGrpc(doctorClient, 'getMyAvailability', { doctorId });
