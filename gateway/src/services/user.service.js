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
// export
//   try {
//     const { doctor_id, limit, status } = req.query;

//     const response = await seeallappointmentService(
//       Number(doctor_id),
//       Number(limit),
//       status
//     );

//     return sucessResponse(
//       res,
//       200,
//       'Appointments retrieved successfully',
//       response.appointments
//     );
//   } catch (error) {
//     return forwardError(error, next);
//   }
// };

// export const selectappointment = async (req, res, next) => {
//   try {
//     const { appointmentId, status, reason } = req.body;

//     const response = await selectappointmentService(
//       Number(appointmentId),
//       Number(req.user.userId),
//       status,
//       reason
//     );

//     return sucessResponse(
//       res,
//       201,
//       'Appointment booked successfully',
//       response
//     );
//   } catch (error) {
//     return forwardError(error, next);
//   }
// };

// export const myappointment = async (req, res, next) => {
//   try {
//     const response = await myappointmentService(
//       Number(req.user.userId),
//       Number(req.query.offset),
//       Number(req.query.limit)
//     );

//     return sucessResponse(
//       res,
//       200,
//       'My appointments retrieved successfully',
//       response.appointments
//     );
//   } catch (error) {
//     return forwardError(error, next);
//   }
// };

// export const cancelmyappointment = async (req, res, next) => {
//   try {
//     const { appointmentId, cancellationReason } = req.body;

//     const response = await cancelmyappointmentService(
//       Number(appointmentId),
//       cancellationReason
//     );

//     return sucessResponse(
//       res,
//       200,
//       'Appointment cancellation requested successfully',
//       response
//     );
//   } catch (error) {
//     return forwardError(error, next);
//   }
// };
