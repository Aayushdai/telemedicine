import doctorClient from '../grpc/clients/doctor.client.js';

export const createDoctorProfile = (doctorData) => {
  return new Promise((resolve, reject) => {
    doctorClient.createDoctorProfile(doctorData, (error, response) => {
      if (error) {
        return reject(error);
      }

      resolve(response);
    });
  });
};
