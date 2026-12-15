import { QueryTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';
import { ChatRoomModel } from '../models/index.js';
import { normalizeDateString, normalizeTimeString } from '../utils/nepalTime.js';

const selectOne = async (sql, replacements) => {
  const rows = await sequelize.query(sql, {
    replacements,
    type: QueryTypes.SELECT,
  });
  return rows[0] ?? null;
};

const selectMany = async (sql, replacements) =>
  sequelize.query(sql, {
    replacements,
    type: QueryTypes.SELECT,
  });

const toMapById = (rows) => new Map(rows.map((row) => [Number(row.id), row]));

const formatFullName = (user) =>
  user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '';

const uniquePositiveIds = (values) => [
  ...new Set(values.map((v) => Number(v)).filter((v) => Number.isInteger(v) && v > 0)),
];

const compareAppointmentsForUser = (a, b, nowNepal) => {
  const aEnd = `${normalizeDateString(a.appointment_date)} ${normalizeTimeString(a.end_time)}`;
  const bEnd = `${normalizeDateString(b.appointment_date)} ${normalizeTimeString(b.end_time)}`;
  const aUpcoming = aEnd >= nowNepal ? 0 : 1;
  const bUpcoming = bEnd >= nowNepal ? 0 : 1;

  if (aUpcoming !== bUpcoming) {
    return aUpcoming - bUpcoming;
  }

  const aStart = `${normalizeDateString(a.appointment_date)} ${normalizeTimeString(a.start_time)}`;
  const bStart = `${normalizeDateString(b.appointment_date)} ${normalizeTimeString(b.start_time)}`;

  if (aUpcoming === 0 && aStart !== bStart) {
    return aStart.localeCompare(bStart);
  }
  if (aUpcoming === 1 && aStart !== bStart) {
    return bStart.localeCompare(aStart);
  }

  return Number(b.id) - Number(a.id);
};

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

    return sequelize.transaction(async (transaction) => {
      await room.update(
        {
          status: 'CLOSED',
          ended_at: room.ended_at || endedAt,
        },
        { transaction },
      );

      await sequelize.query(
        `UPDATE appointments
       SET status = 'COMPLETED'
       WHERE id = :appointmentId`,
        {
          replacements: {
            appointmentId: room.appointment_id,
          },
          transaction,
        },
      );

      return room;
    });
  }

  async findAppointmentWithParticipants(appointmentId) {
    const appointment = await selectOne(
      `SELECT id, patient_id, doctor_id, appointment_date, start_time, end_time, status
       FROM appointments
       WHERE id = :appointmentId
       LIMIT 1`,
      { appointmentId },
    );

    if (!appointment) {
      return null;
    }

    const [patientProfile, doctorProfile] = await Promise.all([
      selectOne('SELECT user_id FROM patient_profiles WHERE id = :patientId LIMIT 1', {
        patientId: appointment.patient_id,
      }),
      selectOne('SELECT user_id FROM doctor_profiles WHERE id = :doctorId LIMIT 1', {
        doctorId: appointment.doctor_id,
      }),
    ]);

    const userIds = uniquePositiveIds([patientProfile?.user_id, doctorProfile?.user_id]);
    const users =
      userIds.length > 0
        ? await selectMany('SELECT id, first_name, last_name FROM users WHERE id IN (:userIds)', {
            userIds,
          })
        : [];
    const userMap = toMapById(users);

    return {
      ...appointment,
      patient_user_id: patientProfile?.user_id ?? null,
      doctor_user_id: doctorProfile?.user_id ?? null,
      patient_name: formatFullName(userMap.get(Number(patientProfile?.user_id))),
      doctor_name: formatFullName(userMap.get(Number(doctorProfile?.user_id))),
    };
  }

  async findUserChatRooms({ userId, nowNepal, limit, offset }) {
    const [patientProfiles, doctorProfiles] = await Promise.all([
      selectMany('SELECT id FROM patient_profiles WHERE user_id = :userId', { userId }),
      selectMany('SELECT id FROM doctor_profiles WHERE user_id = :userId', { userId }),
    ]);

    const patientProfileIds = uniquePositiveIds(patientProfiles.map((p) => p.id));
    const doctorProfileIds = uniquePositiveIds(doctorProfiles.map((d) => d.id));

    const filters = [];
    const replacements = {};
    if (patientProfileIds.length > 0) {
      filters.push('patient_id IN (:patientProfileIds)');
      replacements.patientProfileIds = patientProfileIds;
    }
    if (doctorProfileIds.length > 0) {
      filters.push('doctor_id IN (:doctorProfileIds)');
      replacements.doctorProfileIds = doctorProfileIds;
    }

    if (filters.length === 0) {
      return { count: 0, rows: [] };
    }

    const appointments = await selectMany(
      `SELECT id, patient_id, doctor_id, package_id, status, appointment_date, start_time, end_time
       FROM appointments
       WHERE status IN ('CONFIRMED', 'COMPLETED')
         AND (${filters.join(' OR ')})`,
      replacements,
    );

    if (appointments.length === 0) {
      return { count: 0, rows: [] };
    }

    const appointmentIds = uniquePositiveIds(appointments.map((a) => a.id));
    const chatRooms = await selectMany(
      'SELECT id, appointment_id, status FROM chat_rooms WHERE appointment_id IN (:appointmentIds)',
      { appointmentIds },
    );

    if (chatRooms.length === 0) {
      return { count: 0, rows: [] };
    }

    const roomByAppointmentId = new Map(
      chatRooms.map((room) => [Number(room.appointment_id), room]),
    );

    const matchedAppointments = appointments
      .filter((appointment) => roomByAppointmentId.has(Number(appointment.id)))
      .sort((a, b) => compareAppointmentsForUser(a, b, nowNepal));

    const total = matchedAppointments.length;
    if (total === 0) {
      return { count: 0, rows: [] };
    }

    const pageAppointments = matchedAppointments.slice(offset, offset + limit);
    if (pageAppointments.length === 0) {
      return { count: total, rows: [] };
    }

    const packageIds = uniquePositiveIds(pageAppointments.map((a) => a.package_id));
    const patientIds = uniquePositiveIds(pageAppointments.map((a) => a.patient_id));
    const doctorIds = uniquePositiveIds(pageAppointments.map((a) => a.doctor_id));

    const [packages, patients, doctors] = await Promise.all([
      packageIds.length > 0
        ? selectMany('SELECT id, title FROM doctor_packages WHERE id IN (:packageIds)', {
            packageIds,
          })
        : [],
      patientIds.length > 0
        ? selectMany('SELECT id, user_id FROM patient_profiles WHERE id IN (:patientIds)', {
            patientIds,
          })
        : [],
      doctorIds.length > 0
        ? selectMany('SELECT id, user_id FROM doctor_profiles WHERE id IN (:doctorIds)', {
            doctorIds,
          })
        : [],
    ]);

    const packageMap = toMapById(packages);
    const patientMap = toMapById(patients);
    const doctorMap = toMapById(doctors);

    const userIds = uniquePositiveIds([
      ...patients.map((p) => p.user_id),
      ...doctors.map((d) => d.user_id),
    ]);
    const users =
      userIds.length > 0
        ? await selectMany('SELECT id, first_name, last_name FROM users WHERE id IN (:userIds)', {
            userIds,
          })
        : [];
    const userMap = toMapById(users);

    const rows = pageAppointments.map((appointment) => {
      const room = roomByAppointmentId.get(Number(appointment.id));
      const pkg = packageMap.get(Number(appointment.package_id));
      const patientProfile = patientMap.get(Number(appointment.patient_id));
      const doctorProfile = doctorMap.get(Number(appointment.doctor_id));

      return {
        id: room.id,
        appointment_id: appointment.id,
        package_name: pkg?.title || '',
        patient_name: formatFullName(userMap.get(Number(patientProfile?.user_id))),
        doctor_name: formatFullName(userMap.get(Number(doctorProfile?.user_id))),
        room_status: room.status,
        appointment_status: appointment.status,
        appointment_date: appointment.appointment_date,
        start_time: appointment.start_time,
        end_time: appointment.end_time,
      };
    });

    return { count: total, rows };
  }

  async findChatRoomWithDoctorPackage(chatRoomId) {
    const room = await ChatRoomModel.findByPk(chatRoomId, { raw: true });
    if (!room) {
      return null;
    }

    const appointment = await selectOne(
      `SELECT id, doctor_id, package_id, appointment_date, start_time, end_time, status
       FROM appointments
       WHERE id = :appointmentId
       LIMIT 1`,
      { appointmentId: room.appointment_id },
    );

    if (!appointment) {
      return null;
    }

    const [pkg, doctorProfile] = await Promise.all([
      selectOne('SELECT doctor_profile_id FROM doctor_packages WHERE id = :packageId LIMIT 1', {
        packageId: appointment.package_id,
      }),
      selectOne('SELECT user_id FROM doctor_profiles WHERE id = :doctorId LIMIT 1', {
        doctorId: appointment.doctor_id,
      }),
    ]);

    return {
      id: room.id,
      appointment_id: room.appointment_id,
      room_status: room.status,
      started_at: room.started_at,
      ended_at: room.ended_at,
      created_at: room.created_at,
      updated_at: room.updated_at,
      doctor_id: appointment.doctor_id,
      appointment_date: appointment.appointment_date,
      start_time: appointment.start_time,
      end_time: appointment.end_time,
      appointment_status: appointment.status,
      package_doctor_profile_id: pkg?.doctor_profile_id ?? null,
      doctor_user_id: doctorProfile?.user_id ?? null,
    };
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
