import DoctorAvailability from '../models/DoctorAvailability.js';
import { Op } from 'sequelize';

export class DoctorAvailabilityRepository {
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

const doctorAvailabilityRepository = new DoctorAvailabilityRepository();

export default doctorAvailabilityRepository;

export const findAvailabilityByDate = async ({ doctorProfileId, availableDate, transaction }) => {
  return await DoctorAvailability.findOne({
    where: {
      doctor_profile_id: doctorProfileId,
      available_date: availableDate,
      status: 'AVAILABLE',
    },
    transaction,
  });
};

export const findOverlappingAvailability = async ({
  doctorProfileId,
  availableDate,
  startTime,
  endTime,
  transaction,
}) => {
  return await DoctorAvailability.findOne({
    where: {
      doctor_profile_id: doctorProfileId,
      available_date: availableDate,
      status: 'AVAILABLE',
      [Op.and]: [
        {
          start_time: {
            [Op.lt]: endTime,
          },
        },
        {
          end_time: {
            [Op.gt]: startTime,
          },
        },
      ],
    },
    transaction,
  });
};
