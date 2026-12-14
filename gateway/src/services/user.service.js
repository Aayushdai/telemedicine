import userClient from '../grpc/clients/user.client.js';

const callUserService = (method, request) =>
  new Promise((resolve, reject) => {
    userClient[method](request, (error, response) => {
      //dynamic property access
      if (error) return reject(error);
      resolve(response);
    });
  });

export const getAllUsers = (offset, limit) => callUserService('getAllUsers', { offset, limit });

export const getUserProfile = (userId) => callUserService('getUserProfile', { user_id: userId });

export const createUserProfile = (userId, profileData) =>
  callUserService('createUserProfile', { user_id: userId, ...profileData });

export const updateUserProfile = (userId, updateData) => {
  const request = { user_id: userId };
  for (const field of [
    'first_name',
    'last_name',
    'phone_number',
    'date_of_birth',
    'gender',
    'address',
  ]) {
    const hasField = Object.hasOwn(updateData, field);
    request[field] = updateData[field] ?? '';
    request[`has_${field}`] = hasField;
  }
  return callUserService('updateUserProfile', request);
};

export const updateUserStatus = (userId, accountStatus) =>
  callUserService('updateUserStatus', {
    user_id: userId,
    account_status: accountStatus,
  });

export const requestAccountDeletion = (userId) =>
  callUserService('requestAccountDeletion', {
    user_id: userId,
  });

export const getAccountDeletionRequests = (offset, limit, status = '') =>
  callUserService('getAccountDeletionRequests', {
    offset,
    limit,
    status,
  });

export const reviewAccountDeletion = ({ request_id, admin_id, decision, rejection_reason = '' }) =>
  callUserService('reviewAccountDeletion', {
    request_id,
    admin_id,
    decision,
    rejection_reason,
  });

export const seeallappointment = (doctorId) => {
  return callUserService('seeallappointment', {
    doctor_id: Number(doctorId),
  });
};

// patientUserId is the logged-in user's id; user-service maps it to the patient profile.
export const selectappointment = (patientUserId, bookingData) => {
  return callUserService('selectappointment', {
    patient_id: Number(patientUserId),
    package_id: Number(bookingData.package_id),
    appointment_date: bookingData.appointment_date,
    start_time: bookingData.start_time,
    end_time: bookingData.end_time,
    reason: bookingData.reason,
  });
};

export const myappointment = (patientId) => {
  return callUserService('myappointment', {
    patient_id: Number(patientId),
  });
};

export const cancelmyappointment = (id, patientId, cancellationReason) => {
  return callUserService('cancelmyappointment', {
    id: Number(id),
    patient_id: Number(patientId),
    cancellation_reason: cancellationReason,
  });
};

export const createPackageReview = ({ user_id, package_id, appointment_id, rating, review }) =>
  callUserService('createPackageReview', {
    user_id: Number(user_id),
    package_id: Number(package_id),
    appointment_id: Number(appointment_id),
    rating: Number(rating),
    review,
  });

export const updatePackageReview = ({ user_id, review_id, rating, review }) =>
  callUserService('updatePackageReview', {
    user_id: Number(user_id),
    review_id: Number(review_id),
    rating: Number(rating),
    review,
  });

export const deletePackageReview = ({ user_id, review_id }) =>
  callUserService('deletePackageReview', {
    user_id: Number(user_id),
    review_id: Number(review_id),
  });
