import doctorClient from '../grpc/clients/doctor.client.js';

export const getDoctorAppointments = ({ userId, status, limit, offset }) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorAppointments(
      {
        user_id: Number(userId),
        status: status || 'ALL',
        limit: Number(limit) || 10,
        offset: Number(offset) || 0,
      },
      (error, response) => {
        if (error) return reject(error);
        resolve(response);
      },
    );
  });
};

import userClient from '../grpc/clients/user.client.js';

export const getPatientAppointments = ({ userId, status, limit, offset }) => {
  return new Promise((resolve, reject) => {
    userClient.getPatientAppointments(
      {
        user_id: Number(userId),
        status: status || 'ALL',
        limit: Number(limit) || 10,
        offset: Number(offset) || 0,
      },
      (error, response) => {
        if (error) return reject(error);
        resolve(response);
      },
    );
  });
};
