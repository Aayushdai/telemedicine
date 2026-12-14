import chatClient from '../grpc/clients/chat.client.js';
import { callGrpc } from '../utils/callGrpc.js';

export const getChatRooms = ({ userId, offset, limit }) =>
  callGrpc(chatClient, 'getChatRooms', {
    user_id: Number(userId),
    offset: Number(offset),
    limit: Number(limit),
  });

export const getChatHistory = ({ appointmentId, userId, offset, limit }) =>
  callGrpc(chatClient, 'getChatHistory', {
    appointment_id: Number(appointmentId),
    user_id: Number(userId),
    offset: Number(offset),
    limit: Number(limit),
  });

export const startChatRoom = ({ chatRoomId, userId }) =>
  callGrpc(chatClient, 'startChatRoom', {
    chat_room_id: Number(chatRoomId),
    user_id: Number(userId),
  });

export const endChatRoom = ({ chatRoomId, userId }) =>
  callGrpc(chatClient, 'endChatRoom', {
    chat_room_id: Number(chatRoomId),
    user_id: Number(userId),
  });
