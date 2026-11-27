import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { clients, loadApp, grpcReply, grpcFail, grpcError, requestOf } from './helpers/setup.js';

const app = await loadApp();

describe('POST /api/v1/auth/register', () => {
  const body = {
    first_name: 'Ram',
    last_name: 'Sharma',
    email: 'ram@example.com',
    phone_number: '9800000000',
    password: 'Secret@123',
  };

  it('returns 201 and forwards the body to auth-service', async () => {
    const createdUser = { id: 1, email: body.email };
    clients.auth.registerUser = grpcReply(createdUser);

    const res = await request(app).post('/api/v1/auth/register').send(body);

    assert.equal(res.status, 201);
    assert.equal(res.body.message, 'User registered successfully');
    assert.deepEqual(res.body.user, createdUser);
    assert.equal(clients.auth.registerUser.mock.callCount(), 1);
    assert.deepEqual(requestOf(clients.auth.registerUser), body);
  });

  it('returns 500 through the error handler when auth-service fails', async () => {
    clients.auth.registerUser = grpcFail(grpcError(6, 'Email already exists'));

    const res = await request(app).post('/api/v1/auth/register').send(body);

    assert.equal(res.status, 500);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.message, 'Internal server Error');
    assert.match(res.body.reason, /Email already exists/);
  });
});

describe('POST /api/v1/auth/login', () => {
  const credentials = { email: 'ram@example.com', password: 'Secret@123' };
  const loginResponse = {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    user: { id: 1, email: credentials.email, role: 'PATIENT' },
  };

  it('returns 200 with tokens and user', async () => {
    clients.auth.loginUser = grpcReply(loginResponse);

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User logged in successfully');
    assert.equal(res.body.accessToken, 'access-token');
    assert.equal(res.body.refreshToken, 'refresh-token');
    assert.deepEqual(res.body.user, loginResponse.user);
  });

  it('sends only email and password to auth-service', async () => {
    clients.auth.loginUser = grpcReply(loginResponse);

    await request(app)
      .post('/api/v1/auth/login')
      .send({ ...credentials, role: 'ADMIN' });

    assert.deepEqual(requestOf(clients.auth.loginUser), credentials);
  });

  it('sets an httpOnly refreshToken cookie scoped to /api/v1/auth', async () => {
    clients.auth.loginUser = grpcReply(loginResponse);

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    const cookie = res.headers['set-cookie']?.find((c) => c.startsWith('refreshToken='));
    assert.ok(cookie, 'refreshToken cookie should be set');
    assert.match(cookie, /refreshToken=refresh-token/);
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /Path=\/api\/v1\/auth/);
    assert.match(cookie, /SameSite=Lax/i);
  });

  it('returns 500 through the error handler when credentials are rejected', async () => {
    clients.auth.loginUser = grpcFail(grpcError(16, 'Invalid credentials'));

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    assert.equal(res.status, 500);
    assert.equal(res.body.sucess, false);
    assert.match(res.body.reason, /Invalid credentials/);
  });
});
