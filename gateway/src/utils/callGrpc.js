export const callGrpc = (client, method, request) =>
  new Promise((resolve, reject) => {
    client[method](request, (error, response) => {
      if (error) return reject(error);
      return resolve(response);
    });
  });
