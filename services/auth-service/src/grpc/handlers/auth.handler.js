import grpc from '@grpc/grpc-js';
import { registerUser } from '../../services/User.services.js';

export const registerUserHandler = async (call, callback) => {
  try {
    // Receive registration data from API Gateway
    const userData = call.request;

    // Call business logic
    const user = await registerUser(userData);

    // Return response to API Gateway
    callback(null, {
      status: 201,
      message: 'User registered successfully',
      //data: user,
    });
  } catch (error) {
    console.error('Register user gRPC error:', error);

    let grpcCode = grpc.status.INTERNAL;

    if (error.code === 'INVALID_ARGUMENT') {
      grpcCode = grpc.status.INVALID_ARGUMENT;
    } else if (error.code === 'ALREADY_EXISTS') {
      grpcCode = grpc.status.ALREADY_EXISTS;
    }

    callback({
      code: grpcCode,
      message: grpcCode === grpc.status.INTERNAL ? 'Failed to register user' : error.message,
    });
  }
};
