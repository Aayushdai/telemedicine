import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import {
  clients,
  loadApp,
  grpcReply,
  grpcFail,
  grpcError,
  requestOf,
  bearer,
} from './helpers/setup.js';

const app = await loadApp();

describe('GET /api/v1/chats', () => {
  it('returns paginated chat rooms with package_name, doctor_name, starts_at, and ends_at', async () => {
    const payload = {
      chat_rooms: [
        {
          id: 12,
          appointment_id: 55,
          package_name: 'General Consultation',
          doctor_name: 'Dr. Sita Sharma',
          status: 'ACTIVE',
          appointment_status: 'CONFIRMED',
          starts_at: '2026-12-11T10:00:00+05:45',
          ends_at: '2026-12-11T10:30:00+05:45',
        },
      ],
      pagination: { total: 1, limit: 10, offset: 0, hasNextPage: false, hasPreviousPage: false },
    };
    clients.chat.getChatRooms = grpcReply(payload);

    const res = await request(app)
      .get('/api/v1/chats?offset=0&limit=10')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));

    assert.equal(res.status, 200);
    assert.equal(res.body.sucess, true);
    assert.deepEqual(res.body.data, payload.chat_rooms);
    assert.deepEqual(res.body.pagination, payload.pagination);
    assert.deepEqual(requestOf(clients.chat.getChatRooms), {
      user_id: 101,
      offset: 0,
      limit: 10,
    });
  });

  it('rejects unauthenticated requests, disallowed roles, and invalid pagination', async () => {
    clients.chat.getChatRooms = grpcReply({});

    const unauthRes = await request(app).get('/api/v1/chats');
    assert.equal(unauthRes.status, 401);

    const adminRes = await request(app)
      .get('/api/v1/chats')
      .set('Authorization', bearer({ userId: 1, role: 'ADMIN' }));
    assert.equal(adminRes.status, 403);

    const badQuery = await request(app)
      .get('/api/v1/chats?limit=500')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(badQuery.status, 400);
    assert.equal(clients.chat.getChatRooms.mock.callCount(), 0);
  });
});

describe('GET /api/v1/chats/:appointmentId/messages', () => {
  it('returns paginated chronological chat history through gRPC', async () => {
    const payload = {
      chat_room: { id: 12, appointment_id: 55, status: 'ACTIVE' },
      messages: [
        { id: 1, chat_room_id: 12, appointment_id: 55, sender_id: 101, content: 'Hi' },
        { id: 2, chat_room_id: 12, appointment_id: 55, sender_id: 202, content: 'Hello' },
      ],
      pagination: { total: 2, limit: 10, offset: 0, hasNextPage: false, hasPreviousPage: false },
    };
    clients.chat.getChatHistory = grpcReply(payload);

    const res = await request(app)
      .get('/api/v1/chats/55/messages?offset=0&limit=10')
      .set('Authorization', bearer({ userId: 202, role: 'DOCTOR' }));

    assert.equal(res.status, 200);
    assert.equal(res.body.sucess, true);
    assert.equal(res.body.data.messages.length, 2);
    assert.deepEqual(res.body.pagination, payload.pagination);
    assert.deepEqual(requestOf(clients.chat.getChatHistory), {
      appointment_id: 55,
      user_id: 202,
      offset: 0,
      limit: 10,
    });
  });

  it('forwards gRPC 403 errors for non-participants', async () => {
    clients.chat.getChatHistory = grpcFail(
      grpcError(7, 'You are not authorized to access this appointment chat'),
    );

    const res = await request(app)
      .get('/api/v1/chats/55/messages')
      .set('Authorization', bearer({ userId: 999, role: 'DOCTOR' }));

    assert.equal(res.status, 403);
    assert.equal(res.body.sucess, false);
  });

  it('rejects invalid appointmentId or pagination query parameters', async () => {
    clients.chat.getChatHistory = grpcReply({});

    const badParam = await request(app)
      .get('/api/v1/chats/abc/messages')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(badParam.status, 400);

    const badQuery = await request(app)
      .get('/api/v1/chats/55/messages?limit=500')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(badQuery.status, 400);
    assert.equal(clients.chat.getChatHistory.mock.callCount(), 0);
  });
});

describe('PATCH /api/v1/chats/:chatRoomId/start and /end', () => {
  it('allows DOCTOR to start and end a chat room', async () => {
    clients.chat.startChatRoom = grpcReply({
      chat_room: { id: 12, appointment_id: 55, status: 'ACTIVE' },
    });
    clients.chat.endChatRoom = grpcReply({
      chat_room: { id: 12, appointment_id: 55, status: 'CLOSED' },
    });

    const startRes = await request(app)
      .patch('/api/v1/chats/12/start')
      .set('Authorization', bearer({ userId: 202, role: 'DOCTOR' }));
    assert.equal(startRes.status, 200);
    assert.equal(startRes.body.data.status, 'ACTIVE');
    assert.deepEqual(requestOf(clients.chat.startChatRoom), { chat_room_id: 12, user_id: 202 });

    const endRes = await request(app)
      .patch('/api/v1/chats/12/end')
      .set('Authorization', bearer({ userId: 202, role: 'DOCTOR' }));
    assert.equal(endRes.status, 200);
    assert.equal(endRes.body.data.status, 'CLOSED');
    assert.deepEqual(requestOf(clients.chat.endChatRoom), { chat_room_id: 12, user_id: 202 });
  });

  it('rejects PATIENT from starting or ending a chat room', async () => {
    clients.chat.startChatRoom = grpcReply({});
    clients.chat.endChatRoom = grpcReply({});

    const startRes = await request(app)
      .patch('/api/v1/chats/12/start')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(startRes.status, 403);

    const endRes = await request(app)
      .patch('/api/v1/chats/12/end')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(endRes.status, 403);
    assert.equal(clients.chat.startChatRoom.mock.callCount(), 0);
    assert.equal(clients.chat.endChatRoom.mock.callCount(), 0);
  });
});
