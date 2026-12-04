import doctorClient from '../grpc/clients/doctor.client.js';

export const getSpecializations = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.getSpecializations(data, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const addSpecialization = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.addSpecialization(data, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const updateSpecialization = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.updateSpecialization(data, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const deleteSpecialization = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.deleteSpecialization(data, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
