import { createDoctorProfile } from '../grpc/docotor/doctor.service.js';

export const applyDoctorRole = async (req, res, next) => {
  try {
    const doctorInfo = req.body;

    const response = await createDoctorProfile(doctorInfo);

    const doctorData = JSON.parse(response.data);

    return res.status(201).json({
      status: response.status,
      message: response.message,
      data: doctorData,
    });
  } catch (error) {
    return res.status(401).send(error);
  }
};
