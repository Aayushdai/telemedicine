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

  // Handle both snake_case and camelCase timestamps
  const startedAt = data.started_at || data.startedAt;
  const endedAt = data.ended_at || data.endedAt;
  const createdAt = data.created_at || data.createdAt;
  const updatedAt = data.updated_at || data.updatedAt;

  return {
    id: data.id || 0,
    appointment_id: data.appointment_id || fallbackAppointmentId,
    status: data.status || 'SCHEDULED',
    started_at: startedAt ? new Date(startedAt).toISOString() : null,
    ended_at: endedAt ? new Date(endedAt).toISOString() : null,
    created_at: createdAt ? new Date(createdAt).toISOString() : null,
    updated_at: updatedAt ? new Date(updatedAt).toISOString() : null,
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

  // Ensure timestamps are properly converted
  const createdAt = data.created_at || data.createdAt;
  const updatedAt = data.updated_at || data.updatedAt;

  return {
    id: data.id || 0,
    chat_room_id: data.chat_room_id || 0,
    ...(appointmentId !== undefined && { appointment_id: appointmentId }),
    sender_id: senderId,
    sender_role,
    is_mine: currentUserId !== undefined ? senderId === Number(currentUserId) : false,
    content: data.content || '',
    created_at: createdAt ? new Date(createdAt).toISOString() : null,
    updated_at: updatedAt ? new Date(updatedAt).toISOString() : null,
  };
};
