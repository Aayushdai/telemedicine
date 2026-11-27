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
  expiredBearer,
  wrongSecretBearer,
} from './helpers/setup.js';

const app = await loadApp();

const ADMIN = { userId: 99, role: 'ADMIN' };

// Every admin route must reject missing/invalid tokens and non-admin roles.
const adminRoutes = [
  { method: 'get', path: '/api/v1/admin/users' },
  { method: 'put', path: '/api/v1/admin/users/5' },
  { method: 'patch', path: '/api/v1/admin/users/5/status' },
];

for (const { method, path } of adminRoutes) {
  describe(`${method.toUpperCase()} ${path} - access control`, () => {
    it('returns 401 when no token is sent', async () => {
      const res = await request(app)[method](path);

      assert.equal(res.status, 401);
      assert.equal(res.body.sucess, false);
      assert.equal(res.body.reason, 'Access Token Missing');
    });

    it('returns 401 when the Authorization header is not a Bearer token', async () => {
      const res = await request(app)[method](path).set('Authorization', 'Basic abc');

      assert.equal(res.status, 401);
      assert.equal(res.body.reason, 'Access Token Missing');
    });

    it('returns 401 for a token signed with the wrong secret', async () => {
      const res = await request(app)[method](path).set('Authorization', wrongSecretBearer(ADMIN));

      assert.equal(res.status, 401);
      assert.equal(res.body.reason, 'Invalid Token');
    });

    it('returns 401 for an expired token', async () => {
      const res = await request(app)[method](path).set('Authorization', expiredBearer(ADMIN));

      assert.equal(res.status, 401);
      assert.equal(res.body.reason, 'Token Expired');
    });

    for (const role of ['PATIENT', 'DOCTOR']) {
      it(`returns 403 for a ${role} user`, async () => {
        const res = await request(app)[method](path).set('Authorization', bearer({ role }));

        assert.equal(res.status, 403);
        assert.equal(res.body.message, 'You are not authorized to access this resource');
      });
    }
  });
}

describe('GET /api/v1/admin/users', () => {
  it('returns 200 with the list of users', async () => {
    const users = [
      { id: 1, email: 'a@example.com' },
      { id: 2, email: 'b@example.com' },
    ];
    clients.admin.getAllUser = grpcReply({ users });

    const res = await request(app).get('/api/v1/admin/users').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Users fetched successfully');
    assert.deepEqual(res.body.users, users);
    assert.deepEqual(requestOf(clients.admin.getAllUser), {});
  });

  it('returns 500 when admin-service fails', async () => {
    clients.admin.getAllUser = grpcFail(grpcError(14, 'Service unavailable'));

    const res = await request(app).get('/api/v1/admin/users').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 500);
    assert.equal(res.body.sucess, false);
    assert.match(res.body.reason, /Service unavailable/);
  });
});

describe('PUT /api/v1/admin/users/:id', () => {
  it('returns 200 and sends the body plus the URL id to admin-service', async () => {
    const updated = { id: '5', first_name: 'Hari' };
    clients.admin.updateUser = grpcReply(updated);

    const res = await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ first_name: 'Hari' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User profile updated successfully');
    assert.deepEqual(res.body.user, updated);
    assert.deepEqual(requestOf(clients.admin.updateUser), { first_name: 'Hari', id: '5' });
  });

  it('uses the URL id even if the body contains a different id', async () => {
    clients.admin.updateUser = grpcReply({});

    await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ id: '999', first_name: 'Hari' });

    assert.equal(requestOf(clients.admin.updateUser).id, '5');
  });

  it('returns 500 when admin-service fails', async () => {
    clients.admin.updateUser = grpcFail(grpcError(5, 'User not found'));

    const res = await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ first_name: 'Hari' });

    assert.equal(res.status, 500);
    assert.match(res.body.reason, /User not found/);
  });
});

describe('PATCH /api/v1/admin/users/:id/status', () => {
  it('returns 200 and sends only id and account_status to admin-service', async () => {
    const updated = { id: '5', account_status: 'SUSPENDED' };
    clients.admin.updateStatus = grpcReply(updated);

    const res = await request(app)
      .patch('/api/v1/admin/users/5/status')
      .set('Authorization', bearer(ADMIN))
      .send({ account_status: 'SUSPENDED', role: 'ADMIN' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User status updated successfully');
    assert.deepEqual(res.body.user, updated);
    assert.deepEqual(requestOf(clients.admin.updateStatus), {
      id: '5',
      account_status: 'SUSPENDED',
    });
  });

  it('returns 500 when admin-service fails', async () => {
    clients.admin.updateStatus = grpcFail(grpcError(3, 'Invalid status'));

    const res = await request(app)
      .patch('/api/v1/admin/users/5/status')
      .set('Authorization', bearer(ADMIN))
      .send({ account_status: 'NOPE' });

    assert.equal(res.status, 500);
    assert.match(res.body.reason, /Invalid status/);
  });
});
