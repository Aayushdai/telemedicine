import { Op } from 'sequelize';
import { Appointment, DoctorAvailability } from '../models/index.js';

export class DoctorAvailabilityRepository {
  async createAvailability(availabilityData) {
    return await DoctorAvailability.create(availabilityData);
  }

  async getAvailabilityById(availabilityId, doctorProfileId) {
    const where = { id: availabilityId };
    if (doctorProfileId !== undefined) {
      where.doctor_profile_id = doctorProfileId;
    }

    return await DoctorAvailability.findOne({ where });
  }

  async getAllAvailabilities() {
    return await DoctorAvailability.findAll();
  }

  async getAvailabilitiesByDoctorId(doctorProfileId) {
    return await DoctorAvailability.findAll({
      where: { doctor_profile_id: doctorProfileId },
    });
  }

  async getAvailabilityDates(doctorPackageId) {
    return await DoctorAvailability.findAll({
      attributes: ['available_date'],
      where: {
        doctor_package_id: doctorPackageId,
        status: { [Op.ne]: 'EXPIRED' },
      },
      group: ['available_date'],
      order: [['available_date', 'ASC']],
      raw: true,
    });
  }

  async getAvailabilitiesForDates(doctorPackageId, dates) {
    return await DoctorAvailability.findAll({
      where: {
        doctor_package_id: doctorPackageId,
        available_date: { [Op.in]: dates },
        status: { [Op.ne]: 'EXPIRED' },
      },
      order: [
        ['available_date', 'ASC'],
        ['start_time', 'ASC'],
      ],
    });
  }

  async getAppointmentsForDates(doctorPackageId, dates) {
    return await Appointment.findAll({
      where: {
        package_id: doctorPackageId,
        appointment_date: { [Op.in]: dates },
        status: { [Op.notIn]: ['CANCELLED', 'REJECTED'] },
      },
      order: [
        ['appointment_date', 'ASC'],
        ['start_time', 'ASC'],
      ],
    });
  }

  async updateAvailability(availabilityId, updateData, doctorProfileId) {
    const where = { id: availabilityId };
    if (doctorProfileId !== undefined) {
      where.doctor_profile_id = doctorProfileId;
      if (updateData.doctor_package_id !== undefined) {
        where.doctor_package_id = updateData.doctor_package_id;
      }
    }

    const [updatedRowsCount] = await DoctorAvailability.update(updateData, {
      where,
    });

    return updatedRowsCount > 0 ? this.getAvailabilityById(availabilityId, doctorProfileId) : null;
  }

  async deleteAvailability(availabilityId, doctorProfileId) {
    const where = { id: availabilityId };
    if (doctorProfileId !== undefined) {
      where.doctor_profile_id = doctorProfileId;
    }

    const deletedRowsCount = await DoctorAvailability.destroy({
      where,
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
  excludeAvailabilityId,
  transaction,
}) => {
  const where = {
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
  };
  if (excludeAvailabilityId !== undefined) {
    where.id = { [Op.ne]: excludeAvailabilityId };
  }

  return await DoctorAvailability.findOne({
    where,
    transaction,
  });
};
