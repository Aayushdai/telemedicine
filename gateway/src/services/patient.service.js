import patientClient from '../grpc/clients/patient.client.js';

export const CreatePatientProfile = (patientData) => {
  return new Promise((resolve, reject) => {
    patientClient.createPatientProfile(patientData, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const GetPatientProfile = (patientId) => {
  return new Promise((resolve, reject) => {
    patientClient.getPatientProfile({ id: patientId }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const updatePatientProfile = (patientId, updateData) => {
  return new Promise((resolve, reject) => {
    patientClient.editPatientProfile({ id: patientId, ...updateData }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const DeletePatientProfile = (patientId) => {
  return new Promise((resolve, reject) => {
    patientClient.deletePatientProfile({ id: patientId }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const GetAllPatients = (offset, limit) => {
  return new Promise((resolve, reject) => {
    patientClient.getAllPatientProfile({ offset, limit }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const createAppointmentService = (appointmentData) => {
  return new Promise((resolve, reject) => {
    patientClient.createAppointment(appointmentData, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};

export const getMyAppointments = (patientId) => {
  return new Promise((resolve, reject) => {
    patientClient.getMyAppointments({ patientId }, (error, response) => {
      if (error) return reject(error);
      resolve(response);
    });
  });
};
