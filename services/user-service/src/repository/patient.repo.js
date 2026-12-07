import { User, PatientProfile } from '../models/index.js';

class PatientService {
  async createPatientProfile(patientData) {
    return await PatientProfile.create(patientData);
  }

  async getPatientProfile(patientId) {
    return await PatientProfile.findOne({
      where: { user_id: patientId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone_number'],
        },
      ],
    });
  }

  async updatePatientProfile(patientId, updateData) {
    return await PatientProfile.update(updateData, { where: { user_id: patientId } });
  }

  async deletePatientProfile(patientId) {
    return await PatientProfile.destroy({ where: { user_id: patientId } });
  }

  async getAllPatients({ limit, offset }) {
    return await PatientProfile.findAndCountAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone_number'],
        },
      ],
      limit,
      offset,
      distinct: true,
      order: [['id', 'ASC']],
    });
  }
  async getallPatientsByDoctorId(doctorId) {
    return await PatientProfile.findAll({
      where: { doctor_id: doctorId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone_number'],
        },
      ],
    });
  }
}

export default new PatientService();
