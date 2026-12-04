import appointmentClient from '../grpc/clients/appointment.client.js';

export const createAppointment = (appointmentData) => {
  return new Promise((resolve, reject) => {
    appointmentClient.createAppointment(appointmentData, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const getAppointmentsByUserId = (userId) => {
  return new Promise((resolve, reject) => {
    appointmentClient.getAllAppointments({ userId }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
