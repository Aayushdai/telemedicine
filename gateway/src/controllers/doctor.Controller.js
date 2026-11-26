import { createDoctorProfile } from '../services/doctor.service.js';
import { sucessResponse } from '../utils/apiResponse.js';

export const applyDoctorRole = async (req, res, _next) => {
  try {
    const doctorInfo = req.body;

    const response = await createDoctorProfile(doctorInfo);

    const doctorData = JSON.parse(response.data);

    return sucessResponse(res, response.status, response.message, doctorData);
  } catch (error) {
    return res.status(502).json({
      status: 'error',
      message: 'Unable to create doctor profile',
      details: error.details || error.message,
    });
  }
};
