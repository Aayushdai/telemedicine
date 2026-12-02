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
    phone_number: 9800000000,
    password: 'Secret@123',
  };

  it('returns 201 and forwards the body to auth-service', async () => {
    clients.auth.registerUser = grpcReply({
      status: 201,
      message: 'User registered successfully',
    });

    const res = await request(app).post('/api/v1/auth/register').send(body);

    assert.equal(res.status, 201);
    assert.equal(res.body.sucess, true);
    assert.equal(res.body.message, 'User registered successfully');
    assert.equal('data' in res.body, false);
    assert.equal(clients.auth.registerUser.mock.callCount(), 1);
    assert.deepEqual(requestOf(clients.auth.registerUser), {
      ...body,
      phone_number: String(body.phone_number),
    });
  });

  it('rejects invalid registration data before calling auth-service', async () => {
    clients.auth.registerUser = grpcReply({});

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...body, email: 'invalid-email' });

    assert.equal(res.status, 400);
    assert.equal(clients.auth.registerUser.mock.callCount(), 0);
  });

  it('allows registration without a phone number', async () => {
    clients.auth.registerUser = grpcReply({
      status: 201,
      message: 'User registered successfully',
    });
    const { phone_number, ...bodyWithoutPhone } = body;

    const res = await request(app).post('/api/v1/auth/register').send(bodyWithoutPhone);

    assert.equal(res.status, 201);
    assert.deepEqual(requestOf(clients.auth.registerUser), bodyWithoutPhone);
  });

  it('rejects passwords that do not meet complexity or length requirements', async () => {
    clients.auth.registerUser = grpcReply({});

    for (const password of ['Password1', 'Strong@Password123456']) {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...body, password });

      assert.equal(res.status, 400);
    }

    assert.equal(clients.auth.registerUser.mock.callCount(), 0);
  });

  it('returns 409 when auth-service reports a duplicate email', async () => {
    clients.auth.registerUser = grpcFail(grpcError(6, 'An account with this email already exists'));

    const res = await request(app).post('/api/v1/auth/register').send(body);

    assert.equal(res.status, 409);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.message, 'CONFLICT');
    assert.equal(res.body.reason, 'An account with this email already exists');
  });

  it('returns 400 for invalid data rejected by auth-service', async () => {
    clients.auth.registerUser = grpcFail(grpcError(3, 'Registration data is invalid'));

    const res = await request(app).post('/api/v1/auth/register').send(body);

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'BAD_REQUEST');
    assert.equal(res.body.reason, 'Registration data is invalid');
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
    assert.equal(res.body.sucess, true);
    assert.equal(res.body.message, 'User logged in successfully');
    assert.equal(res.body.data.accessToken, 'access-token');
    assert.equal(res.body.data.refreshToken, 'refresh-token');
    assert.deepEqual(res.body.data.user, loginResponse.user);
  });

  it('sends only email and password to auth-service', async () => {
    clients.auth.loginUser = grpcReply(loginResponse);

    await request(app)
      .post('/api/v1/auth/login')
      .send({ ...credentials, role: 'ADMIN' });

    assert.deepEqual(requestOf(clients.auth.loginUser), credentials);
  });

  it('rejects invalid credentials before calling auth-service', async () => {
    clients.auth.loginUser = grpcReply(loginResponse);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ ...credentials, password: '' });

    assert.equal(res.status, 400);
    assert.equal(clients.auth.loginUser.mock.callCount(), 0);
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

  it('returns 401 when auth-service rejects credentials', async () => {
    clients.auth.loginUser = grpcFail(grpcError(16, 'Invalid credentials'));

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    assert.equal(res.status, 401);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.message, 'UNAUTHORIZED');
    assert.equal(res.body.reason, 'Invalid credentials');
  });

  it('returns 403 when auth-service rejects a suspended account', async () => {
    clients.auth.loginUser = grpcFail(grpcError(7, 'This account is suspended'));

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    assert.equal(res.status, 403);
    assert.equal(res.body.message, 'FORBIDDEN');
    assert.equal(res.body.reason, 'This account is suspended');
  });

  it('maps auth-service outages and timeouts to gateway errors', async () => {
    for (const [code, expectedStatus, expectedMessage] of [
      [14, 503, 'SERVICE_UNAVAILABLE'],
      [4, 504, 'GATEWAY_TIMEOUT'],
    ]) {
      clients.auth.loginUser = grpcFail(grpcError(code, 'upstream error'));

      const res = await request(app).post('/api/v1/auth/login').send(credentials);

      assert.equal(res.status, expectedStatus);
      assert.equal(res.body.message, expectedMessage);
    }
  });

  it('does not expose internal auth-service error details', async () => {
    clients.auth.loginUser = grpcFail(grpcError(13, 'Authentication service failed'));

    const res = await request(app).post('/api/v1/auth/login').send(credentials);

    assert.equal(res.status, 500);
    assert.equal(res.body.reason, 'Authentication service failed');
  });
});
