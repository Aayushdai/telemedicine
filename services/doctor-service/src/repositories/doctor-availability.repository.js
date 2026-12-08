import DoctorAvailability from '../models/DoctorAvailability.js';

class DoctorAvailabilityRepository {
  async createAvailability(availabilityData) {
    return await DoctorAvailability.create(availabilityData);
  }

  async getAvailabilityById(availabilityId) {
    return await DoctorAvailability.findByPk(availabilityId);
  }

  async getAllAvailabilities() {
    return await DoctorAvailability.findAll();
  }

  async getAvailabilitiesByDoctorId(doctorId) {
    return await DoctorAvailability.findAll({ where: { doctor_id: doctorId } });
  }

  async updateAvailability(availabilityId, updateData) {
    const [updatedRowsCount] = await DoctorAvailability.update(updateData, {
      where: { id: availabilityId },
    });
    return updatedRowsCount > 0 ? this.getAvailabilityById(availabilityId) : null;
  }

  async deleteAvailability(availabilityId) {
    const deletedRowsCount = await DoctorAvailability.destroy({
      where: { id: availabilityId },
    });
    return deletedRowsCount > 0;
  }
}
export default new DoctorAvailabilityRepository();
