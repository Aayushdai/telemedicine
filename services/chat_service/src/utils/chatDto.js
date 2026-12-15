import { NEPAL_UTC_OFFSET, normalizeDateString, normalizeTimeString } from './nepalTime.js';

export const toChatRoomDTO = (room, fallbackAppointmentId = 0, participants = {}) => {
  const names = {
    patient_name: (participants.patient_name || '').trim(),
    doctor_name: (participants.doctor_name || '').trim(),
  };

  if (!room) {
    return {
      id: 0,
      appointment_id: fallbackAppointmentId,
      status: 'SCHEDULED',
      started_at: null,
      ended_at: null,
      created_at: null,
      updated_at: null,
      ...names,
    };
  }

  const data = room.toJSON ? room.toJSON() : room;

  return {
    id: data.id || 0,
    appointment_id: data.appointment_id || fallbackAppointmentId,
    status: data.status || 'SCHEDULED',
    started_at: data.started_at ? new Date(data.started_at).toISOString() : null,
    ended_at: data.ended_at ? new Date(data.ended_at).toISOString() : null,
    created_at: data.created_at ? new Date(data.created_at).toISOString() : null,
    updated_at: data.updated_at ? new Date(data.updated_at).toISOString() : null,
    ...names,
  };
};

export const toChatRoomListItemDTO = (row, nowMs = Date.now()) => {
  const dateStr = normalizeDateString(row.appointment_date);
  const startStr = normalizeTimeString(row.start_time);
  const endStr = normalizeTimeString(row.end_time);
  const endMs = Date.parse(`${dateStr}T${endStr}${NEPAL_UTC_OFFSET}`);

  let status = row.room_status || 'SCHEDULED';
  if (
    status !== 'CLOSED' &&
    (nowMs > endMs ||
      ['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(row.appointment_status))
  ) {
    status = 'CLOSED';
  }

  return {
    id: Number(row.id) || 0,
    appointment_id: Number(row.appointment_id),
    package_name: row.package_name || '',
    patient_name: (row.patient_name || '').trim(),
    doctor_name: (row.doctor_name || '').trim(),
    status,
    appointment_status: row.appointment_status || '',
    starts_at: `${dateStr}T${startStr}${NEPAL_UTC_OFFSET}`,
    ends_at: `${dateStr}T${endStr}${NEPAL_UTC_OFFSET}`,
  };
};

export const toChatMessageDTO = (
  message,
  { appointmentId, currentUserId, patientUserId, doctorUserId } = {},
) => {
  const data = message.toJSON ? message.toJSON() : message;
  const senderId = Number(data.sender_id);

  let sender_role = '';
  if (patientUserId !== undefined && senderId === Number(patientUserId)) {
    sender_role = 'PATIENT';
  } else if (doctorUserId !== undefined && senderId === Number(doctorUserId)) {
    sender_role = 'DOCTOR';
  }

  return {
    id: data.id || 0,
    chat_room_id: data.chat_room_id || 0,
    ...(appointmentId !== undefined && { appointment_id: appointmentId }),
    sender_id: senderId,
    sender_role,
    is_mine: currentUserId !== undefined ? senderId === Number(currentUserId) : false,
    content: data.content || '',
    created_at: data.created_at ? new Date(data.created_at).toISOString() : null,
    updated_at: data.updated_at ? new Date(data.updated_at).toISOString() : null,
  };
};
