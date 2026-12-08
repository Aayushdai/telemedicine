import { Appointment } from '../models/index.js';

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

  async getAppointmentsByDoctorId(doctorId) {
    return await Appointment.findAll({
      where: { doctor_id: doctorId },
    });
  }
}

export default new AppointmentRepository();
