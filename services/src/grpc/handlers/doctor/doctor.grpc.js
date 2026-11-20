import grpc from '@grpc/grpc-js';

import { applyDoctorRole } from '../../../services/doctor.service.js';

export const createDoctor = async (call, callback) => {
  try {
    console.log('Received gRPC request:', call.request);
    const doctorInfo = call.request;

    const doctor = await applyDoctorRole(doctorInfo);

    const doctorData = typeof doctor?.toJSON === 'function' ? doctor.toJSON() : doctor;

    const jsonData = JSON.stringify(doctorData ?? null);

    callback(null, {
      status: 'success',
      message: 'Doctor profile created successfully',
      data: jsonData,
    });
  } catch (error) {
    console.error('CreateDoctor gRPC error:', error);

    callback({
      code: grpc.status.INTERNAL,
      message: 'Failed to create doctor profile',
    });
  }
};
