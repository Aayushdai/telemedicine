// import { createDoctorProfile } from '../services/doctor.service.js';

// export const applyDoctorRole = async (req, res, next) => {
//   try {
//     const doctorInfo = req.body;

//     const response = await createDoctorProfile(doctorInfo);

//     const doctorData = JSON.parse(response.data);

//     return res.status(201).json({
//       status: response.status,
//       message: response.message,
//       data: doctorData,
//     });
//   } catch (error) {
//     return res.status(502).json({
//       status: 'error',
//       message: 'Unable to create doctor profile',
//       details: error.details || error.message,
//     });
//   }
// };
