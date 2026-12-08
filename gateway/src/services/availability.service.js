import doctorAvailabilityClient from '../grpc/clients/doctorAvailibility.client.js';

export const createAvailability = (availabilityData, userId) => {
  return new Promise((resolve, reject) => {
    doctorAvailabilityClient.createDoctorAvailability(
      { ...availabilityData, user_id: userId },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};
