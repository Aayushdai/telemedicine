import { createPagination } from '../../../../shared/utils/pagination.js';
import chatMessageRepository from '../repositories/chatMessage.repo.js';
import chatRoomRepository from '../repositories/chatRoom.repo.js';
import { getValidatedAppointment, joinAppointmentChatRoom } from './chatRoomService.js';
import { validateMessageContent, validatePagination } from '../validators/chat.validator.js';
import { toChatMessageDTO, toChatRoomDTO } from '../utils/chatDto.js';
import logger from '../../../../shared/utils/logger.js';

export const sendChatMessage = async ({
  appointmentId,
  senderUserId,
  content,
  nowMs = Date.now(),
}) => {
  const trimmedContent = validateMessageContent(content);

  const { appointment, chatRoom } = await joinAppointmentChatRoom(
    appointmentId,
    senderUserId,
    nowMs,
  );

  const savedMessage = await chatMessageRepository.create({
    chat_room_id: chatRoom.id,
    sender_id: Number(senderUserId),
    content: trimmedContent,
  });

  const messageDTO = toChatMessageDTO(savedMessage, {
    appointmentId: appointment.id,
    currentUserId: senderUserId,
    patientUserId: appointment.patient_user_id,
    doctorUserId: appointment.doctor_user_id,
  });

  // Add appointment details for socket response
  messageDTO.appointment_details = {
    patient_user_id: appointment.patient_user_id,
    doctor_user_id: appointment.doctor_user_id,
    patient_name: appointment.patient_name,
    doctor_name: appointment.doctor_name,
  };

  logger.info('Chat message sent successfully', {
    appointmentId: appointment.id,
    chatRoomId: chatRoom.id,
    senderUserId,
  });

  return messageDTO;
};

export const getChatHistory = async ({ appointmentId, userId, limit, offset }) => {
  const appointment = await getValidatedAppointment(appointmentId, userId);

  const paginationParams = validatePagination({ limit, offset });

  const room = await chatRoomRepository.findByAppointmentId(appointment.id);

  const participants = {
    patient_name: appointment.patient_name,
    doctor_name: appointment.doctor_name,
  };

  if (!room) {
    logger.info('Chat history requested; no chat room exists yet', {
      appointmentId: appointment.id,
      userId,
    });

    return {
      chat_room: toChatRoomDTO(null, appointment.id, participants),
      messages: [],
      pagination: createPagination(0, [], paginationParams.limit, paginationParams.offset),
    };
  }

  const { count, rows } = await chatMessageRepository.findByChatRoomId(room.id, paginationParams);

  logger.info('Chat history retrieved successfully', {
    appointmentId: appointment.id,
    chatRoomId: room.id,
    userId,
    messageCount: rows.length,
  });

  return {
    chat_room: toChatRoomDTO(room, appointment.id, participants),
    messages: rows.map((row) =>
      toChatMessageDTO(row, {
        appointmentId: appointment.id,
        currentUserId: userId,
        patientUserId: appointment.patient_user_id,
        doctorUserId: appointment.doctor_user_id,
      }),
    ),
    pagination: createPagination(count, rows, paginationParams.limit, paginationParams.offset),
  };
};
