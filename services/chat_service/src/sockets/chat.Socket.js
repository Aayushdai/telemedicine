import { joinAppointmentChatRoom } from '../services/chatRoomService.js';
import { sendChatMessage } from '../services/chatMessageService.js';
import { parsePositiveInt } from '../validators/chat.validator.js';
import { addUserSocket, removeUserSocket } from './onlineUsers.js';

const getRoomName = (appointmentId) => `appointment:${appointmentId}`;

const safeAck = (ack, payload) => {
  if (typeof ack === 'function') {
    ack(payload);
  }
};

const registerChatHandlers = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.data.user?.userId;
    if (!userId) {
      socket.disconnect(true);
      return;
    }

    addUserSocket(userId, socket.id);

    socket.on('chat:join', async (payload = {}, ack) => {
      try {
        const { chatRoom } = await joinAppointmentChatRoom(payload.appointmentId, userId);
        await socket.join(getRoomName(chatRoom.appointment_id));
        safeAck(ack, { ok: true, data: { chatRoom } });
      } catch (error) {
        safeAck(ack, { ok: false, message: error.message || 'Unable to join chat room' });
      }
    });

    socket.on('chat:send', async (payload = {}, ack) => {
      try {
        const savedMessage = await sendChatMessage({
          appointmentId: payload.appointmentId,
          senderUserId: userId,
          content: payload.content,
        });

        socket.to(getRoomName(savedMessage.appointment_id)).emit('chat:message', {
          ...savedMessage,
          is_mine: false,
        });
        safeAck(ack, { ok: true, data: savedMessage });
      } catch (error) {
        safeAck(ack, { ok: false, message: error.message || 'Unable to send message' });
      }
    });

    socket.on('chat:leave', async (payload = {}, ack) => {
      try {
        const appointmentId = parsePositiveInt(payload.appointmentId, 'appointmentId');
        await socket.leave(getRoomName(appointmentId));
        safeAck(ack, { ok: true });
      } catch (error) {
        safeAck(ack, { ok: false, message: error.message || 'Unable to leave chat room' });
      }
    });

    socket.on('disconnect', () => {
      removeUserSocket(userId, socket.id);
    });
  });
};

export default registerChatHandlers;
