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

// Helper to get participant names from appointment
const getParticipantNames = (appointment) => {
  return {
    patient_name: (appointment?.patient_name || '').trim(),
    doctor_name: (appointment?.doctor_name || '').trim(),
  };
};

// Determine sender and receiver names based on role
const getSenderReceiverNames = (senderUserId, appointment) => {
  const senderId = Number(senderUserId);
  const patientId = Number(appointment?.patient_user_id);
  const doctorId = Number(appointment?.doctor_user_id);
  const patientName = (appointment?.patient_name || '').trim();
  const doctorName = (appointment?.doctor_name || '').trim();

  if (senderId === patientId) {
    return { sender_name: patientName, receiver_name: doctorName };
  } else if (senderId === doctorId) {
    return { sender_name: doctorName, receiver_name: patientName };
  }
  return { sender_name: '', receiver_name: '' };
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
        const { appointment, chatRoom } = await joinAppointmentChatRoom(
          payload.appointmentId,
          userId,
        );
        await socket.join(getRoomName(chatRoom.appointment_id));

        const { patient_name, doctor_name } = getParticipantNames(appointment);

        // Simple acknowledgment
        safeAck(ack, {
          ok: true,
          message: 'Socket joined',
          data: {
            patient_name,
            doctor_name,
          },
        });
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

        // Get appointment details from saved message
        const appointment = savedMessage.appointment_details;

        const { sender_name, receiver_name } = getSenderReceiverNames(userId, appointment);

        // Broadcast to all in room EXCEPT sender
        socket.to(getRoomName(savedMessage.appointment_id)).emit('chat:message', {
          ok: true,
          message: 'New message received',
          data: {
            sender_name,
            receiver_name,
            content: savedMessage.content,
            created_at: savedMessage.created_at,
          },
        });

        // Simple acknowledgment for sender
        safeAck(ack, {
          ok: true,
          message: 'Message sent successfully',
        });
      } catch (error) {
        safeAck(ack, { ok: false, message: error.message || 'Unable to send message' });
      }
    });

    socket.on('chat:leave', async (payload = {}, ack) => {
      try {
        const appointmentId = parsePositiveInt(payload.appointmentId, 'appointmentId');
        await socket.leave(getRoomName(appointmentId));
        safeAck(ack, { ok: true, message: 'Left chat room' });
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
