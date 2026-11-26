import grpc from '@grpc/grpc-js';
import { applyDoctorRole } from '../../services/doctor.service.js';

export const applyDoctorRoleHandler = async (call, callback) => {
  try {
    // Receive registration data from API Gateway
    const applyData = call.request;

    // Call business logic
    const doctorApplyData = JSON.stringify(await applyDoctorRole(applyData));

    // Return response to API Gateway
    callback(null, {
      status: 201,
      message: 'Doctor Role Applied Sucessful',
      data: doctorApplyData,
    });
  } catch (error) {
    console.error('Doctor role apply gRPC error:', error);

    let grpcCode = grpc.status.INTERNAL;

    if (error.code === 'INVALID_ARGUMENT') {
      grpcCode = grpc.status.INVALID_ARGUMENT;
    } else if (error.code === 'ALREADY_EXISTS') {
      grpcCode = grpc.status.ALREADY_EXISTS;
    }

    callback({
      code: grpcCode,
      message: grpcCode === grpc.status.INTERNAL ? 'Failed to apply for role' : error.message,
    });
  }
};
