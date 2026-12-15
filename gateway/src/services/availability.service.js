import doctorAvailabilityClient from '../grpc/clients/doctorAvailibility.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const createAvailability = (availabilityData, userId) =>
  callGrpc(doctorAvailabilityClient, 'createDoctorAvailability', {
    ...availabilityData,
    user_id: userId,
  });

export const deleteAvailability = (availabilityId, userId) =>
  callGrpc(doctorAvailabilityClient, 'deleteAvailability', {
    id: Number(availabilityId),
    user_id: userId,
  });

export const updateAvailability = (availabilityId, availabilityData, userId) =>
  callGrpc(doctorAvailabilityClient, 'updateAvailability', {
    id: availabilityId,
    ...availabilityData,
    user_id: userId,
  });

export const getPackageAvailability = (query, userId, role) =>
  callGrpc(doctorAvailabilityClient, 'getPackageAvailability', {
    doctor_package_id: query.doctor_package_id ?? 0,
    user_id: userId,
    role,
    offset: query.offset,
    limit: query.limit,
  });
