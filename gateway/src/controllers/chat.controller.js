import {
  endChatRoom,
  getChatHistory,
  getChatRooms,
  startChatRoom,
} from '../services/chat.service.js';
import { sucessResponse } from '../utils/apiResponse.js';
import { forwardError } from '../utils/forwardError.js';

export const getChatRoomsController = async (req, res, next) => {
  try {
    const { offset, limit } = req.query;
    const response = await getChatRooms({
      userId: req.user.userId,
      offset,
      limit,
    });

    return sucessResponse(
      res,
      200,
      'Chat rooms retrieved successfully',
      response.chat_rooms,
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const getChatHistoryController = async (req, res, next) => {
  try {
    const { offset, limit } = req.query;
    const response = await getChatHistory({
      appointmentId: req.params.appointmentId,
      userId: req.user.userId,
      offset,
      limit,
    });

    return sucessResponse(
      res,
      200,
      'Chat history retrieved successfully',
      {
        chat_room: response.chat_room,
        messages: response.messages,
      },
      response.pagination,
    );
  } catch (error) {
    return forwardError(error, next);
  }
};

export const startChatRoomController = async (req, res, next) => {
  try {
    const response = await startChatRoom({
      chatRoomId: req.params.chatRoomId,
      userId: req.user.userId,
    });

    return sucessResponse(res, 200, 'Chat room started successfully', response.chat_room);
  } catch (error) {
    return forwardError(error, next);
  }
};

export const endChatRoomController = async (req, res, next) => {
  try {
    const response = await endChatRoom({
      chatRoomId: req.params.chatRoomId,
      userId: req.user.userId,
    });

    return sucessResponse(res, 200, 'Chat room ended successfully', response.chat_room);
  } catch (error) {
    return forwardError(error, next);
  }
};
