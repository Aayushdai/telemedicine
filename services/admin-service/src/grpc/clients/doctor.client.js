import grpc from '@grpc/grpc-js';
import doctorProto from '../proto/doctor.proto.js';

const doctorClient = new doctorProto.DoctorService(
  process.env.GRPC_DOCTOR_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export const reviewDoctorApplicationRequest = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.reviewDoctorApplication(data, (error, response) => {
      if (error) return reject(error);

      resolve(response);
    });
  });
};
