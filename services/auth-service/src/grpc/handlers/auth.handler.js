import grpc from '@grpc/grpc-js';
import { registerUser, loginUser } from '../../services/User.services.js';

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

export const loginUserHandler = async (call, callback) => {
  try {
    const { email, password } = call.request;
    const user = await loginUser(email, password);
    callback(null, {
      accessToken: user.accessToken,
      refreshToken: user.refreshToken,
      user: {
        id: user.user.id,
        first_name: user.user.first_name,
        last_name: user.user.last_name,
        email: user.user.email,
        phone_number: user.user.phone_number,
        role: user.user.role,
      },
    });
  } catch (error) {
    console.log(error);
    callback(error);
  }
};
