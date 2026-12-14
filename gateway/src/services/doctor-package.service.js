import doctorClient from '../grpc/clients/doctor.client.js';

export const createDoctorPackage = (packageData) => {
  return new Promise((resolve, reject) => {
    doctorClient.createDoctorPackage(packageData, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const getMyDoctorPackage = (user_id, { offset = 0, limit = 10 } = {}) => {
  return new Promise((resolve, reject) => {
    doctorClient.getMyDoctorPackage(
      { user_id, offset: Number(offset), limit: Number(limit) },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const getDoctorPackageById = ({ package_id }) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorPackageById(
      {
        package_id: Number(package_id),
      },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const getPackageReviews = ({ package_id, offset = 0, limit = 10 }) => {
  return new Promise((resolve, reject) => {
    doctorClient.getPackageReviews(
      {
        package_id: Number(package_id),
        offset: Number(offset),
        limit: Number(limit),
      },
      (error, response) => {
        if (error) {
          return reject(error);
        }
        resolve(response);
      },
    );
  });
};

export const updateDoctorPackage = (packageData) => {
  return new Promise((resolve, reject) => {
    doctorClient.updateDoctorPackage(packageData, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const deactivateDoctorPackage = (user_id) => {
  return new Promise((resolve, reject) => {
    doctorClient.deactivateDoctorPackage({ user_id }, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const getDoctorPackages = (query) => {
  return new Promise((resolve, reject) => {
    doctorClient.getDoctorPackages(query, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const reviewDoctorPackage = (data) => {
  return new Promise((resolve, reject) => {
    doctorClient.reviewDoctorPackage(data, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};

export const getApprovedDoctorPackages = (query) => {
  return new Promise((resolve, reject) => {
    doctorClient.getApprovedDoctorPackages(query, (error, response) => {
      if (error) {
        return reject(error);
      }
      resolve(response);
    });
  });
};
