import { QueryTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';
import { ChatRoomModel } from '../models/index.js';

class ChatRoomRepository {
  async findByAppointmentId(appointmentId, options = {}) {
    return ChatRoomModel.findOne({
      where: { appointment_id: appointmentId },
      ...options,
    });
  }

  async create(data, options = {}) {
    return ChatRoomModel.create(data, options);
  }

  async findOrCreateActiveRoom(appointmentId) {
    return sequelize.transaction(async (transaction) => {
      let room = await ChatRoomModel.findOne({
        where: { appointment_id: appointmentId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!room) {
        try {
          room = await ChatRoomModel.create(
            {
              appointment_id: appointmentId,
              status: 'ACTIVE',
              started_at: new Date(),
            },
            { transaction },
          );
          return room;
        } catch (error) {
          if (error.name !== 'SequelizeUniqueConstraintError') {
            throw error;
          }
          room = await ChatRoomModel.findOne({
            where: { appointment_id: appointmentId },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });
        }
      }

      if (room && room.status === 'SCHEDULED') {
        await room.update(
          {
            status: 'ACTIVE',
            started_at: room.started_at || new Date(),
          },
          { transaction },
        );
      }

      return room;
    });
  }

  async markClosed(roomId, endedAt = new Date()) {
    const room = await ChatRoomModel.findByPk(roomId);
    if (!room || room.status === 'CLOSED') {
      return room;
    }

    return room.update({
      status: 'CLOSED',
      ended_at: room.ended_at || endedAt,
    });
  }

  async findAppointmentWithParticipants(appointmentId) {
    const rows = await sequelize.query(
      `SELECT
         a.id,
         a.patient_id,
         a.doctor_id,
         a.appointment_date,
         a.start_time,
         a.end_time,
         a.status,
         pp.user_id AS patient_user_id,
         dp.user_id AS doctor_user_id,
         CONCAT(pat_user.first_name, ' ', pat_user.last_name) AS patient_name,
         CONCAT(doc_user.first_name, ' ', doc_user.last_name) AS doctor_name
       FROM appointments a
       JOIN patient_profiles pp ON pp.id = a.patient_id
       JOIN users pat_user ON pat_user.id = pp.user_id
       JOIN doctor_profiles dp ON dp.id = a.doctor_id
       JOIN users doc_user ON doc_user.id = dp.user_id
       WHERE a.id = :appointmentId
       LIMIT 1`,
      {
        replacements: { appointmentId },
        type: QueryTypes.SELECT,
      },
    );

    return rows[0] ?? null;
  }

  async findUserChatRooms({ userId, nowNepal, limit, offset }) {
    const baseFromWhere = `
      FROM chat_rooms cr
      JOIN appointments a ON a.id = cr.appointment_id
      JOIN doctor_packages pkg ON pkg.id = a.package_id
      JOIN patient_profiles pp ON pp.id = a.patient_id
      JOIN users pat_user ON pat_user.id = pp.user_id
      JOIN doctor_profiles dp ON dp.id = a.doctor_id
      JOIN users doc_user ON doc_user.id = dp.user_id
      WHERE (pp.user_id = :userId OR dp.user_id = :userId)
        AND a.status IN ('CONFIRMED', 'COMPLETED')
    `;

    const [countRow] = await sequelize.query(`SELECT COUNT(*) AS total ${baseFromWhere}`, {
      replacements: { userId },
      type: QueryTypes.SELECT,
    });

    const total = Number(countRow?.total ?? 0);
    if (total === 0) {
      return { count: 0, rows: [] };
    }

    const rows = await sequelize.query(
      `SELECT
         cr.id AS id,
         a.id AS appointment_id,
         pkg.title AS package_name,
         CONCAT(pat_user.first_name, ' ', pat_user.last_name) AS patient_name,
         CONCAT(doc_user.first_name, ' ', doc_user.last_name) AS doctor_name,
         cr.status AS room_status,
         a.status AS appointment_status,
         a.appointment_date,
         a.start_time,
         a.end_time
       ${baseFromWhere}
       ORDER BY
         CASE WHEN CONCAT(a.appointment_date, ' ', a.end_time) >= :nowNepal THEN 0 ELSE 1 END ASC,
         CASE WHEN CONCAT(a.appointment_date, ' ', a.end_time) >= :nowNepal THEN CONCAT(a.appointment_date, ' ', a.start_time) END ASC,
         CONCAT(a.appointment_date, ' ', a.start_time) DESC,
         a.id DESC
       LIMIT :limit OFFSET :offset`,
      {
        replacements: { userId, nowNepal, limit, offset },
        type: QueryTypes.SELECT,
      },
    );

    return { count: total, rows };
  }

  async findChatRoomWithDoctorPackage(chatRoomId) {
    const rows = await sequelize.query(
      `SELECT
         cr.id,
         cr.appointment_id,
         cr.status AS room_status,
         cr.started_at,
         cr.ended_at,
         cr.created_at,
         cr.updated_at,
         a.doctor_id,
         a.appointment_date,
         a.start_time,
         a.end_time,
         a.status AS appointment_status,
         pkg.doctor_profile_id AS package_doctor_profile_id,
         dp.user_id AS doctor_user_id
       FROM chat_rooms cr
       JOIN appointments a ON a.id = cr.appointment_id
       JOIN doctor_packages pkg ON pkg.id = a.package_id
       JOIN doctor_profiles dp ON dp.id = a.doctor_id
       WHERE cr.id = :chatRoomId
       LIMIT 1`,
      {
        replacements: { chatRoomId },
        type: QueryTypes.SELECT,
      },
    );

    return rows[0] ?? null;
  }

  async markActive(roomId, startedAt = new Date()) {
    const room = await ChatRoomModel.findByPk(roomId);
    if (!room) return null;

    return room.update({
      status: 'ACTIVE',
      started_at: room.started_at || startedAt,
    });
  }
}

export default new ChatRoomRepository();
