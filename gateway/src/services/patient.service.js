import doctorClient from '../grpc/clients/patient.client.js';

export const CreatePatientProfile = (patientData) => {
  return new Promise((resolve, reject) => {
    doctorClient.createPatientProfile(patientData, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const GetPatientProfile = (patientId) => {
  return new Promise((resolve, reject) => {
    doctorClient.getPatientProfile({ id: patientId }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const updatePatientProfile = (patientId, updateData) => {
  return new Promise((resolve, reject) => {
    doctorClient.editPatientProfile({ id: patientId, ...updateData }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const DeletePatientProfile = (patientId) => {
  return new Promise((resolve, reject) => {
    doctorClient.deletePatientProfile({ id: patientId }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const GetAllPatients = () => {
  return new Promise((resolve, reject) => {
    doctorClient.getAllPatientProfile({}, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};
