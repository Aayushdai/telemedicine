import DoctorProfile from '../models/DoctorProfile.js';
import Specialization from '../models/Specialization.js';
import sequelize from '../config/database.js';

//apply the doctor role along with specilization
export const addDoctorRole = async (specializationData, doctorRoleData) => {
  return await sequelize.transaction(async (transaction) => {
    const specResult = await Specialization.create(specializationData, {
      transaction,
    });

    const specializationId = specResult.id;

    const doctorData = {
      ...doctorRoleData,
      Specialization_id: specializationId,
    };

    const doctorResult = await DoctorProfile.create(doctorData, {
      transaction,
    });

    return doctorResult;
  });
};
