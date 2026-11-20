import { applyDoctorRole } from '../../../services/src/services/doctor.service.js';
export const applyRole = async (req, res) => {
  console.log(req.body);
  const result = await applyDoctorRole(req.body);
  return res.status(201).json({
    doctorData: result,
  });
};
