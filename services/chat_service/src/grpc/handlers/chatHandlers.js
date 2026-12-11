import { grpcErrorHandler } from '../../../../../shared/utils/grpcErrorHandler.js';
import { endChatRoom, getUserChatRooms, startChatRoom } from '../../services/chatRoomService.js';
import { getChatHistory } from '../../services/chatMessageService.js';

export const getChatRoomsHandler = async (call, callback) => {
  try {
    const { user_id, offset, limit } = call.request;
    const result = await getUserChatRooms({
      userId: user_id,
      offset,
      limit,
    });
    return callback(null, result);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const getChatHistoryHandler = async (call, callback) => {
  try {
    const { appointment_id, user_id, offset, limit } = call.request;
    const result = await getChatHistory({
      appointmentId: appointment_id,
      userId: user_id,
      offset,
      limit,
    });
    return callback(null, result);
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const startChatRoomHandler = async (call, callback) => {
  try {
    const { chat_room_id, user_id } = call.request;
    const chatRoom = await startChatRoom({
      chatRoomId: chat_room_id,
      userId: user_id,
    });
    return callback(null, { chat_room: chatRoom });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};

export const endChatRoomHandler = async (call, callback) => {
  try {
    const { chat_room_id, user_id } = call.request;
    const chatRoom = await endChatRoom({
      chatRoomId: chat_room_id,
      userId: user_id,
    });
    return callback(null, { chat_room: chatRoom });
  } catch (error) {
    return grpcErrorHandler(error, callback);
  }
};
