import { Appointment } from '../models/index.js';
import { Op, QueryTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';

class AppointmentRepository {
  async createAppointment(appointmentData) {
    return await Appointment.create(appointmentData);
  }

  async getAppointmentById(appointmentId) {
    return await Appointment.findByPk(appointmentId);
  }

  async getAllAppointments({ limit, offset }) {
    return await Appointment.findAndCountAll({
      limit,
      offset,
      order: [['id', 'ASC']],
    });
  }

  async updateAppointment(appointmentId, updateData) {
    const [updatedRowsCount] = await Appointment.update(updateData, {
      where: { id: appointmentId },
    });
    return updatedRowsCount > 0 ? this.getAppointmentById(appointmentId) : null;
  }

  async deleteAppointment(appointmentId) {
    const deletedRowsCount = await Appointment.destroy({
      where: { id: appointmentId },
    });
    return deletedRowsCount > 0;
  }

  async createAppointmentWithHold(appointmentData) {
    const transaction = await sequelize.transaction();

    try {
      const { doctor_id, appointment_date, start_time, end_time } = appointmentData;

      const now = new Date();

      // 1. Lock the doctor's profile row.
      // Every booking for this doctor must acquire this same lock.
      const doctor = await sequelize.query(
        `SELECT id
         FROM doctor_profiles
         WHERE id = :doctorId
         FOR UPDATE`,
        {
          replacements: { doctorId: doctor_id },
          type: QueryTypes.SELECT,
          transaction,
        },
      );

      if (!doctor.length) {
        await transaction.rollback();
        return null;
      }

      // 2. Check for an overlapping confirmed appointment
      // or a pending appointment whose hold has not expired.
      const existingAppointment = await Appointment.findOne({
        where: {
          doctor_id,
          appointment_date,

          // Detect overlapping time ranges.
          start_time: { [Op.lt]: end_time },
          end_time: { [Op.gt]: start_time },

          [Op.or]: [
            { status: 'CONFIRMED' },
            {
              status: 'PENDING',
              hold_expires_at: { [Op.gt]: now },
            },
          ],
        },
        transaction,
      });

      // 3. If another patient has reserved this slot, reject it.
      if (existingAppointment) {
        await transaction.rollback();

        if (existingAppointment.status === 'CONFIRMED') {
          throw new AppError(9, 'This appointment slot is already booked');
        }

        throw new AppError(
          9,
          'This appointment slot is temporarily reserved by another patient. Please try again later',
        );
      }

      // 4. Create the temporary reservation.
      const appointment = await Appointment.create(
        {
          ...appointmentData,
          status: 'PENDING',
          hold_expires_at: new Date(now.getTime() + 5 * 60 * 1000),
        },
        { transaction },
      );

      // 5. Commit the reservation.
      await transaction.commit();

      return appointment;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAppointmentsByPatientId(userId, { status, limit, offset }) {
    // Find patient profile by user_id
    const patientProfile = await sequelize.query(
      `SELECT id FROM patient_profiles WHERE user_id = :userId LIMIT 1`,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      },
    );

    if (!patientProfile.length) {
      return { count: 0, rows: [] };
    }

    const whereClause = { patient_id: patientProfile[0].id };

    // Add status filter if provided and not 'ALL'
    if (status && status !== 'ALL') {
      whereClause.status = status;
    }

    return await Appointment.findAndCountAll({
      where: whereClause,
      order: [
        ['appointment_date', 'DESC'],
        ['start_time', 'DESC'],
      ],
      limit,
      offset,
    });
  }
}

export default new AppointmentRepository();
