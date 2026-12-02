import { reviewDoctorApplicationRequest } from '../grpc/clients/doctor.client.js';
export const updateApplicationService = async (data) => {
  const resposne = await reviewDoctorApplicationRequest(data);
  return resposne;
};
