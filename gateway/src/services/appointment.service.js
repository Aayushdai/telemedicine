import doctorClient from '../grpc/clients/doctor.client.js';

export const getDoctorAppointments = (doctorId) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorAppointments({ doctor_id: Number(doctorId) }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const updateAppointmentStatus = (id, doctorId, status) => {
  return new Promise((resolve, reject) => {
    doctorClient.updateAppointmentStatus(
      {
        id: Number(id),
        doctor_id: Number(doctorId),
        status,
      },
      (error, response) => {
        if (error) return reject(error);
        resolve(response);
      },
    );
  });
};
