import authClient from '../grpc/clients/auth.client.js';

export const registerAccount = (registerData) => {
  return new Promise((resolve, reject) => {
    authClient.registerUser(registerData, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
