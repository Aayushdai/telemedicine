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

export const deleteAvailability = (availabilityId, userId) => {
  return new Promise((resolve, reject) => {
    doctorAvailabilityClient.deleteAvailability(
      { id: Number(availabilityId), user_id: userId },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const updateAvailability = (availabilityId, availabilityData, userId) => {
  return new Promise((resolve, reject) => {
    doctorAvailabilityClient.updateAvailability(
      { id: availabilityId, ...availabilityData, user_id: userId },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const getPackageAvailability = (query, userId, role) => {
  return new Promise((resolve, reject) => {
    doctorAvailabilityClient.getPackageAvailability(
      {
        doctor_package_id: query.doctor_package_id ?? 0,
        user_id: userId,
        role,
        offset: query.offset,
        limit: query.limit,
      },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};
