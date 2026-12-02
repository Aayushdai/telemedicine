import authClient from '../grpc/clients/auth.client.js';

export const registerAccount = (registerData) => {
  const request = {
    ...registerData,
    ...(registerData.phone_number !== undefined && {
      phone_number: String(registerData.phone_number),
    }),
  };

  return new Promise((resolve, reject) => {
    authClient.registerUser(request, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const loginUser = (email, password) => {
  return new Promise((resolve, reject) => {
    authClient.loginUser({ email, password }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
