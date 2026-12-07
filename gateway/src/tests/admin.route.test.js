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
  { method: 'get', path: '/api/v1/admin/users/5' },
  { method: 'put', path: '/api/v1/admin/users/5' },
  { method: 'patch', path: '/api/v1/admin/users/5/status' },
  { method: 'get', path: '/api/v1/admin/doctorRoleApplication' },
  { method: 'get', path: '/api/v1/admin/doctorRoleApplication/8' },
  { method: 'patch', path: '/api/v1/admin/doctorRoleApplication/8' },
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
      assert.equal(res.body.reason.name, 'TokenExpiredError');
    });

    for (const role of ['PATIENT', 'DOCTOR']) {
      it(`returns 403 for a ${role} user`, async () => {
        const res = await request(app)[method](path).set('Authorization', bearer({ role }));

        assert.equal(res.status, 403);
        assert.equal(res.body.message, 'FORBIDDEN');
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
    const reply = { users, pagination: { total: 2, offset: 0, limit: 10 } };
    clients.admin.getAllUser = grpcReply(reply);

    const res = await request(app).get('/api/v1/admin/users').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Users retrieved successfully');
    assert.deepEqual(res.body.data, reply);
    assert.deepEqual(requestOf(clients.admin.getAllUser), { offset: 0, limit: 10 });
  });

  it('passes offset and limit from the query string', async () => {
    clients.admin.getAllUser = grpcReply({ users: [] });

    await request(app)
      .get('/api/v1/admin/users?offset=20&limit=5')
      .set('Authorization', bearer(ADMIN));

    assert.deepEqual(requestOf(clients.admin.getAllUser), { offset: 20, limit: 5 });
  });

  it('returns 400 when limit is over 100', async () => {
    clients.admin.getAllUser = grpcReply({ users: [] });

    const res = await request(app)
      .get('/api/v1/admin/users?limit=101')
      .set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 400);
    assert.equal(clients.admin.getAllUser.mock.callCount(), 0);
  });

  it('returns 503 when admin-service is unavailable', async () => {
    clients.admin.getAllUser = grpcFail(grpcError(14, 'Service unavailable'));

    const res = await request(app).get('/api/v1/admin/users').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 503);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.reason, 'Service unavailable');
  });
});

describe('GET /api/v1/admin/users/:id', () => {
  it('returns 200 with the user and sends the numeric id to admin-service', async () => {
    const user = { id: 5, email: 'a@example.com' };
    clients.admin.getUserById = grpcReply(user);

    const res = await request(app).get('/api/v1/admin/users/5').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User retrieved successfully');
    assert.deepEqual(res.body.data, user);
    assert.deepEqual(requestOf(clients.admin.getUserById), { id: 5 });
  });

  it('returns 400 for a non-numeric id', async () => {
    clients.admin.getUserById = grpcReply({});

    const res = await request(app)
      .get('/api/v1/admin/users/abc')
      .set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 400);
    assert.equal(clients.admin.getUserById.mock.callCount(), 0);
  });

  it('returns 404 when admin-service cannot find the user', async () => {
    clients.admin.getUserById = grpcFail(grpcError(5, 'User not found'));

    const res = await request(app).get('/api/v1/admin/users/5').set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'User not found');
  });
});

describe('PUT /api/v1/admin/users/:id', () => {
  it('returns 200 and sends the body plus the URL id to admin-service', async () => {
    const updated = { id: 5, first_name: 'Hari' };
    clients.admin.updateUser = grpcReply({ user: updated });

    const res = await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ first_name: 'Hari' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User updated successfully');
    assert.deepEqual(res.body.data, updated);
    assert.deepEqual(requestOf(clients.admin.updateUser), { first_name: 'Hari', id: 5 });
  });

  it('uses the URL id even if the body contains a different id', async () => {
    clients.admin.updateUser = grpcReply({ user: {} });

    await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ id: '999', first_name: 'Hari' });

    assert.equal(requestOf(clients.admin.updateUser).id, 5);
  });

  it('returns 400 for a non-numeric id', async () => {
    clients.admin.updateUser = grpcReply({ user: {} });

    const res = await request(app)
      .put('/api/v1/admin/users/abc')
      .set('Authorization', bearer(ADMIN))
      .send({ first_name: 'Hari' });

    assert.equal(res.status, 400);
    assert.equal(clients.admin.updateUser.mock.callCount(), 0);
  });

  it('returns 404 when admin-service cannot find the user', async () => {
    clients.admin.updateUser = grpcFail(grpcError(5, 'User not found'));

    const res = await request(app)
      .put('/api/v1/admin/users/5')
      .set('Authorization', bearer(ADMIN))
      .send({ first_name: 'Hari' });

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'User not found');
  });
});

describe('PATCH /api/v1/admin/users/:id/status', () => {
  it('returns 200 and sends only id and account_status to admin-service', async () => {
    const updated = { id: 5, account_status: 'SUSPENDED' };
    clients.admin.updateStatus = grpcReply({ user: updated });

    const res = await request(app)
      .patch('/api/v1/admin/users/5/status')
      .set('Authorization', bearer(ADMIN))
      .send({ account_status: 'SUSPENDED', role: 'ADMIN' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'User status updated successfully');
    assert.deepEqual(res.body.data, updated);
    assert.deepEqual(requestOf(clients.admin.updateStatus), {
      id: 5,
      account_status: 'SUSPENDED',
    });
  });

  it('returns 400 for an unknown account_status without calling admin-service', async () => {
    clients.admin.updateStatus = grpcReply({ user: {} });

    const res = await request(app)
      .patch('/api/v1/admin/users/5/status')
      .set('Authorization', bearer(ADMIN))
      .send({ account_status: 'NOPE' });

    assert.equal(res.status, 400);
    assert.equal(res.body.reason[0].field, 'body.account_status');
    assert.equal(clients.admin.updateStatus.mock.callCount(), 0);
  });

  it('returns 404 when admin-service cannot find the user', async () => {
    clients.admin.updateStatus = grpcFail(grpcError(5, 'User not found'));

    const res = await request(app)
      .patch('/api/v1/admin/users/5/status')
      .set('Authorization', bearer(ADMIN))
      .send({ account_status: 'ACTIVE' });

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'User not found');
  });
});

describe('GET /api/v1/admin/doctorRoleApplication', () => {
  const URL = '/api/v1/admin/doctorRoleApplication';

  it('returns 200 with the applications and default paging', async () => {
    const reply = { applications: [{ id: 8 }], pagination: { total: 1, offset: 0, limit: 10 } };
    clients.doctorAdmin.getAllDoctorApplication = grpcReply(reply);

    const res = await request(app).get(URL).set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Doctor applications retrieved successfully');
    assert.deepEqual(res.body.data, reply);
    assert.deepEqual(requestOf(clients.doctorAdmin.getAllDoctorApplication), {
      offset: 0,
      limit: 10,
      kyc_status: 'ALL',
    });
  });

  for (const kyc_status of ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']) {
    it(`forwards the ${kyc_status} filter to doctor-service with pagination`, async () => {
      clients.doctorAdmin.getAllDoctorApplication = grpcReply({ applications: [] });

      await request(app)
        .get(`${URL}?offset=20&limit=5&kyc_status=${kyc_status}`)
        .set('Authorization', bearer(ADMIN));

      assert.deepEqual(requestOf(clients.doctorAdmin.getAllDoctorApplication), {
        offset: 20,
        limit: 5,
        kyc_status,
      });
    });
  }

  it('rejects an unsupported kyc_status without calling doctor-service', async () => {
    clients.doctorAdmin.getAllDoctorApplication = grpcReply({ applications: [] });

    const res = await request(app)
      .get(`${URL}?kyc_status=UNKNOWN`)
      .set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 400);
    assert.equal(clients.doctorAdmin.getAllDoctorApplication.mock.callCount(), 0);
  });

  it('returns 503 when admin-service is unavailable', async () => {
    clients.doctorAdmin.getAllDoctorApplication = grpcFail(grpcError(14, 'Service unavailable'));

    const res = await request(app).get(URL).set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 503);
    assert.equal(res.body.reason, 'Service unavailable');
  });
});

describe('GET /api/v1/admin/doctorRoleApplication/:applicationId', () => {
  const URL = '/api/v1/admin/doctorRoleApplication/8';

  it('returns 200 with the application and sends the numeric id', async () => {
    const application = { id: 8, kyc_status: 'PENDING' };
    clients.doctorAdmin.getDoctorApplicationByID = grpcReply({ application });

    const res = await request(app).get(URL).set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Doctor application retrieved successfully');
    assert.deepEqual(res.body.data, application);
    assert.deepEqual(requestOf(clients.doctorAdmin.getDoctorApplicationByID), { applicationId: 8 });
  });

  it('returns 400 for a non-numeric id', async () => {
    clients.doctorAdmin.getDoctorApplicationByID = grpcReply({});

    const res = await request(app)
      .get('/api/v1/admin/doctorRoleApplication/abc')
      .set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 400);
    assert.equal(clients.doctorAdmin.getDoctorApplicationByID.mock.callCount(), 0);
  });

  it('returns 404 when the application does not exist', async () => {
    clients.doctorAdmin.getDoctorApplicationByID = grpcFail(grpcError(5, 'Application not found'));

    const res = await request(app).get(URL).set('Authorization', bearer(ADMIN));

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'Application not found');
  });
});

describe('PATCH /api/v1/admin/doctorRoleApplication/:applicationId', () => {
  const URL = '/api/v1/admin/doctorRoleApplication/8';
  const patch = (body) => request(app).patch(URL).set('Authorization', bearer(ADMIN)).send(body);

  it('returns 200 and sends the review to doctor-service', async () => {
    const reply = { status: 200, message: 'Application approved' };
    clients.doctor.reviewDoctorApplication = grpcReply(reply);

    const res = await patch({ kyc_status: 'APPROVED' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Doctor application reviewed successfully');
    assert.deepEqual(res.body.data, reply);
    const sent = requestOf(clients.doctor.reviewDoctorApplication);
    assert.equal(sent.applicationId, 8);
    assert.equal(sent.kyc_status, 'APPROVED');
    assert.equal(sent.rejection_reason, '');
  });

  it(
    'sends the reviewing admin as user_id',
    { todo: 'controller sends userId, but doctor.proto applicationRequest expects user_id' },
    async () => {
      clients.doctor.reviewDoctorApplication = grpcReply({});

      await patch({ kyc_status: 'APPROVED' });

      assert.equal(requestOf(clients.doctor.reviewDoctorApplication).user_id, ADMIN.userId);
    },
  );

  it('passes the rejection reason through', async () => {
    clients.doctor.reviewDoctorApplication = grpcReply({});

    await patch({ kyc_status: 'REJECTED', rejection_reason: 'License expired' });

    assert.equal(
      requestOf(clients.doctor.reviewDoctorApplication).rejection_reason,
      'License expired',
    );
  });

  it('returns 400 for an unknown kyc_status without calling doctor-service', async () => {
    clients.doctor.reviewDoctorApplication = grpcReply({});

    const res = await patch({ kyc_status: 'PENDING' });

    assert.equal(res.status, 400);
    assert.equal(res.body.reason[0].message, 'Action must be APPROVED or REJECTED');
    assert.equal(clients.doctor.reviewDoctorApplication.mock.callCount(), 0);
  });

  it('returns 409 when doctor-service reports a conflict', async () => {
    clients.doctor.reviewDoctorApplication = grpcFail(grpcError(6, 'Application already reviewed'));

    const res = await patch({ kyc_status: 'APPROVED' });

    assert.equal(res.status, 409);
    assert.equal(res.body.reason, 'Application already reviewed');
  });
});
