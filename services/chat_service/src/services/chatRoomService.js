import { AppError } from '../../../../shared/utils/AppError.js';
import { createPagination } from '../../../../shared/utils/pagination.js';
import chatRoomRepository from '../repositories/chatRoom.repo.js';
import { parsePositiveInt, validatePagination } from '../validators/chat.validator.js';
import { toChatRoomDTO, toChatRoomListItemDTO } from '../utils/chatDto.js';
import { formatNepalDateTime, toNepalTimestampMs } from '../utils/nepalTime.js';
import logger from '../../../../shared/utils/logger.js';

const TEN_MINUTES_MS = 10 * 60 * 1000;

export const assertAppointmentParticipant = (appointment, userId) => {
  const parsedUserId = parsePositiveInt(userId, 'userId');
  const isPatient = Number(appointment.patient_user_id) === parsedUserId;
  const isDoctor = Number(appointment.doctor_user_id) === parsedUserId;

  if (!isPatient && !isDoctor) {
    throw new AppError(7, 'You are not authorized to access this appointment chat');
  }
};

export const assertChatRoomActive = (room, appointment, nowMs = Date.now()) => {
  if (!room) {
    throw new AppError(5, 'Chat room not found');
  }

  if (
    room.status === 'CLOSED' ||
    ['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(appointment.status)
  ) {
    throw new AppError(7, 'Chat room is closed');
  }

  if (appointment.status !== 'CONFIRMED') {
    throw new AppError(7, 'Chat is only available for confirmed appointments');
  }

  if (room.status !== 'ACTIVE') {
    throw new AppError(7, 'Chat room is not active yet');
  }

  const endMs = toNepalTimestampMs(appointment.appointment_date, appointment.end_time);

  if (nowMs > endMs) {
    throw new AppError(7, 'Chat is no longer available because the appointment has ended');
  }
};

export const getValidatedAppointment = async (appointmentId, userId) => {
  const parsedAppointmentId = parsePositiveInt(appointmentId, 'appointmentId');

  const appointment = await chatRoomRepository.findAppointmentWithParticipants(parsedAppointmentId);

  if (!appointment) {
    throw new AppError(5, 'Appointment not found');
  }

  assertAppointmentParticipant(appointment, userId);

  return appointment;
};

export const joinAppointmentChatRoom = async (appointmentId, userId, nowMs = Date.now()) => {
  const appointment = await getValidatedAppointment(appointmentId, userId);
  const room = await chatRoomRepository.findByAppointmentId(appointment.id);

  assertChatRoomActive(room, appointment, nowMs);

  logger.info('User joined appointment chat room', {
    appointmentId: appointment.id,
    userId,
    chatRoomId: room.id,
  });

  return {
    appointment,
    chatRoom: toChatRoomDTO(room, appointment.id, {
      patient_name: appointment.patient_name || '',
      doctor_name: appointment.doctor_name || '',
    }),
  };
};

export const getChatRoomDetails = async (appointmentId, userId, nowMs = Date.now()) => {
  const appointment = await getValidatedAppointment(appointmentId, userId);
  let room = await chatRoomRepository.findByAppointmentId(appointment.id);

  if (room && room.status !== 'CLOSED') {
    const endMs = toNepalTimestampMs(appointment.appointment_date, appointment.end_time);

    if (
      nowMs > endMs ||
      ['COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW'].includes(appointment.status)
    ) {
      room = await chatRoomRepository.markClosed(room.id, new Date(Math.min(nowMs, endMs)));

      logger.info('Chat room automatically closed', {
        appointmentId: appointment.id,
        chatRoomId: room.id,
      });
    }
  }

  return toChatRoomDTO(room, appointment.id, {
    patient_name: appointment.patient_name || '',
    doctor_name: appointment.doctor_name || '',
  });
};

export const getUserChatRooms = async ({ userId, limit, offset, nowMs = Date.now() }) => {
  const parsedUserId = parsePositiveInt(userId, 'userId');
  const paginationParams = validatePagination({ limit, offset });
  const nowNepal = formatNepalDateTime(nowMs);

  const { count, rows } = await chatRoomRepository.findUserChatRooms({
    userId: parsedUserId,
    nowNepal,
    ...paginationParams,
  });

  const chatRooms = rows.map((row) => toChatRoomListItemDTO(row, nowMs));

  logger.info('User chat rooms retrieved successfully', {
    userId: parsedUserId,
    chatRoomCount: chatRooms.length,
  });

  return {
    chat_rooms: chatRooms,
    pagination: createPagination(count, chatRooms, paginationParams.limit, paginationParams.offset),
  };
};

const getValidatedDoctorOwnedChatRoom = async (chatRoomId, userId) => {
  const parsedChatRoomId = parsePositiveInt(chatRoomId, 'chatRoomId');
  const parsedUserId = parsePositiveInt(userId, 'userId');

  const room = await chatRoomRepository.findChatRoomWithDoctorPackage(parsedChatRoomId);

  if (!room) {
    throw new AppError(5, 'Chat room not found');
  }

  const isDoctorOwner = Number(room.doctor_user_id) === parsedUserId;
  const isSameDoctorPackage = Number(room.package_doctor_profile_id) === Number(room.doctor_id);

  if (!isDoctorOwner || !isSameDoctorPackage) {
    throw new AppError(7, 'You are not authorized to manage this chat room');
  }

  return room;
};

export const startChatRoom = async ({ chatRoomId, userId, nowMs = Date.now() }) => {
  const room = await getValidatedDoctorOwnedChatRoom(chatRoomId, userId);

  // 1. Check chat room status first
  if (room.room_status === 'CLOSED') {
    throw new AppError(9, 'Chat room is already closed');
  }

  if (room.room_status === 'ACTIVE') {
    const appointment = await chatRoomRepository.findAppointmentWithParticipants(
      room.appointment_id,
    );

    return toChatRoomDTO(
      {
        ...room,
        status: room.room_status,
      },
      room.appointment_id,
      {
        patient_name: appointment?.patient_name || '',
        doctor_name: appointment?.doctor_name || '',
      },
    );
  }

  // 2. Check appointment status
  if (room.appointment_status !== 'CONFIRMED') {
    throw new AppError(7, 'Only confirmed appointment chats can be started');
  }

  // 3. Check time constraint
  const startMs = toNepalTimestampMs(room.appointment_date, room.start_time);

  if (nowMs < startMs - TEN_MINUTES_MS) {
    throw new AppError(
      7,
      'Chat can only be started within 10 minutes before the appointment start time',
    );
  }

  const updatedRoom = await chatRoomRepository.markActive(room.id, new Date(nowMs));

  const appointment = await chatRoomRepository.findAppointmentWithParticipants(room.appointment_id);

  logger.info('Chat room started successfully', {
    chatRoomId: room.id,
    appointmentId: room.appointment_id,
    doctorUserId: userId,
  });

  return toChatRoomDTO(updatedRoom, room.appointment_id, {
    patient_name: appointment?.patient_name || '',
    doctor_name: appointment?.doctor_name || '',
  });
};

export const endChatRoom = async ({ chatRoomId, userId, nowMs = Date.now() }) => {
  const room = await getValidatedDoctorOwnedChatRoom(chatRoomId, userId);

  // 1. Check chat room status first
  if (room.room_status === 'CLOSED') {
    throw new AppError(9, 'Chat room is already closed');
  }

  if (room.room_status !== 'ACTIVE') {
    throw new AppError(7, 'Chat room must be active before it can be ended');
  }

  // 2. Check appointment status
  // If room is ACTIVE, appointment must be CONFIRMED.

  // 3. Check time constraint
  const endMs = toNepalTimestampMs(room.appointment_date, room.end_time);

  if (nowMs < endMs) {
    throw new AppError(
      7,
      'Chat room can only be ended after the appointment end time has been reached',
    );
  }

  const updatedRoom = await chatRoomRepository.markClosed(room.id, new Date(nowMs));

  const appointment = await chatRoomRepository.findAppointmentWithParticipants(room.appointment_id);

  logger.info('Chat room ended successfully', {
    chatRoomId: room.id,
    appointmentId: room.appointment_id,
    doctorUserId: userId,
  });

  return toChatRoomDTO(updatedRoom, room.appointment_id, {
    patient_name: appointment?.patient_name || '',
    doctor_name: appointment?.doctor_name || '',
  });
};
