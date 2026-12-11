import chatClient from '../grpc/clients/chat.client.js';

const callChatService = (method, request) =>
  new Promise((resolve, reject) => {
    chatClient[method](request, (error, response) => {
      if (error) return reject(error);
      return resolve(response);
    });
  });

export const getChatRooms = ({ userId, offset, limit }) =>
  callChatService('getChatRooms', {
    user_id: Number(userId),
    offset: Number(offset),
    limit: Number(limit),
  });

export const getChatHistory = ({ appointmentId, userId, offset, limit }) =>
  callChatService('getChatHistory', {
    appointment_id: Number(appointmentId),
    user_id: Number(userId),
    offset: Number(offset),
    limit: Number(limit),
  });

export const startChatRoom = ({ chatRoomId, userId }) =>
  callChatService('startChatRoom', {
    chat_room_id: Number(chatRoomId),
    user_id: Number(userId),
  });

export const endChatRoom = ({ chatRoomId, userId }) =>
  callChatService('endChatRoom', {
    chat_room_id: Number(chatRoomId),
    user_id: Number(userId),
  });
