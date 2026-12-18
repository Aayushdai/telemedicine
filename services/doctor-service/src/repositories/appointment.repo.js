import { Appointment, DoctorProfile } from '../models/index.js';

class AppointmentRepository {
  async createAppointment(appointmentData) {
    return await Appointment.create(appointmentData);
  }

  async getAppointmentById(appointmentId) {
    return await Appointment.findByPk(appointmentId);
  }

  async getAllAppointments() {
    return await Appointment.findAll();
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

  async getAppointmentsByDoctorId(userId, { status, limit, offset }) {
    const doctor = await DoctorProfile.findOne({
      where: { user_id: userId },
    });

    if (!doctor) {
      return { count: 0, rows: [] };
    }

    const whereClause = { doctor_id: doctor.id };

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
  async getDoctorProfileByUserId(userId) {
    return await DoctorProfile.findOne({
      where: { user_id: userId },
    });
  }

  async getUpcomingAppointments({ from_datetime, to_datetime }) {
    return await Appointment.findAll({
      where: {
        appointment_date: {
          $between: [from_datetime, to_datetime],
        },
      },
    });
  }
}

export default new AppointmentRepository();
