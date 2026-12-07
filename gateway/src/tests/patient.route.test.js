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
  wrongSecretBearer,
} from './helpers/setup.js';

const app = await loadApp();

const BASE = '/api/v1/patient';
const PATIENT = { userId: 42, role: 'PATIENT' };

const protectedRoutes = [
  { method: 'get', path: `${BASE}/myprofile` },
  { method: 'post', path: BASE },
  { method: 'put', path: `${BASE}/3` },
  { method: 'delete', path: `${BASE}/3` },
];

for (const { method, path } of protectedRoutes) {
  describe(`${method.toUpperCase()} ${path} - access control`, () => {
    it('returns 401 when no token is sent', async () => {
      const res = await request(app)[method](path);

      assert.equal(res.status, 401);
      assert.equal(res.body.reason, 'Access Token Missing');
    });

    it('returns 401 for an invalid token', async () => {
      const res = await request(app)[method](path).set('Authorization', wrongSecretBearer());

      assert.equal(res.status, 401);
      assert.equal(res.body.reason, 'Invalid Token');
    });
  });
}

describe('GET /api/v1/patient/myprofile', () => {
  it('returns 200 and looks up the profile using the userId from the token', async () => {
    const profile = { id: 42, gender: 'MALE' };
    clients.patient.getPatientProfile = grpcReply(profile);

    const res = await request(app).get(`${BASE}/myprofile`).set('Authorization', bearer(PATIENT));

    assert.equal(res.status, 200);
    assert.equal(res.body.sucess, true);
    assert.equal(res.body.message, 'Patient profile retrieved successfully');
    assert.deepEqual(res.body.data, profile);
    assert.deepEqual(requestOf(clients.patient.getPatientProfile), { id: 42 });
  });

  it('returns 404 with details when user-service cannot find the profile', async () => {
    clients.patient.getPatientProfile = grpcFail(grpcError(5, 'Patient not found'));

    const res = await request(app).get(`${BASE}/myprofile`).set('Authorization', bearer(PATIENT));

    assert.equal(res.status, 404);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.message, 'NOT_FOUND');
    assert.equal(res.body.reason, 'Patient not found');
  });
});

describe('POST /api/v1/patient', () => {
  const body = { user_id: 42, date_of_birth: '2000-01-01', gender: 'MALE', address: 'Kathmandu' };

  it('returns 201 and forwards the validated body to user-service', async () => {
    const created = { id: 1, ...body };
    clients.patient.createPatientProfile = grpcReply(created);

    const res = await request(app)
      .post(BASE)
      .set('Authorization', bearer(PATIENT))
      .send({ ...body, blood_group: 'A+' });

    assert.equal(res.status, 201);
    assert.equal(res.body.message, 'Patient profile created successfully');
    assert.deepEqual(res.body.data, created);
    assert.deepEqual(requestOf(clients.patient.createPatientProfile), body);
  });

  it('returns 400 when user_id is missing', async () => {
    clients.patient.createPatientProfile = grpcReply({});
    const { user_id: _id, ...noUser } = body;

    const res = await request(app).post(BASE).set('Authorization', bearer(PATIENT)).send(noUser);

    assert.equal(res.status, 400);
    assert.equal(res.body.reason[0].field, 'body.user_id');
    assert.equal(clients.patient.createPatientProfile.mock.callCount(), 0);
  });

  it('returns 400 for an unknown gender', async () => {
    clients.patient.createPatientProfile = grpcReply({});

    const res = await request(app)
      .post(BASE)
      .set('Authorization', bearer(PATIENT))
      .send({ ...body, gender: 'X' });

    assert.equal(res.status, 400);
    assert.equal(clients.patient.createPatientProfile.mock.callCount(), 0);
  });

  it('returns 409 with details when the profile already exists', async () => {
    clients.patient.createPatientProfile = grpcFail(grpcError(6, 'Profile already exists'));

    const res = await request(app).post(BASE).set('Authorization', bearer(PATIENT)).send(body);

    assert.equal(res.status, 409);
    assert.equal(res.body.reason, 'Profile already exists');
  });
});

describe('PUT /api/v1/patient/:id', () => {
  it('returns 200 and sends the URL id plus the body to user-service', async () => {
    const updated = { id: 3, address: 'Pokhara' };
    clients.patient.editPatientProfile = grpcReply(updated);

    const res = await request(app)
      .put(`${BASE}/3`)
      .set('Authorization', bearer(PATIENT))
      .send({ address: 'Pokhara' });

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Patient profile updated successfully');
    assert.deepEqual(res.body.data, updated);
    assert.deepEqual(requestOf(clients.patient.editPatientProfile), { id: 3, address: 'Pokhara' });
  });

  it('returns 400 for a non-numeric id', async () => {
    clients.patient.editPatientProfile = grpcReply({});

    const res = await request(app)
      .put(`${BASE}/abc`)
      .set('Authorization', bearer(PATIENT))
      .send({ address: 'Pokhara' });

    assert.equal(res.status, 400);
    assert.equal(clients.patient.editPatientProfile.mock.callCount(), 0);
  });

  it('returns 404 with details when user-service cannot find the profile', async () => {
    clients.patient.editPatientProfile = grpcFail(grpcError(5, 'Patient not found'));

    const res = await request(app)
      .put(`${BASE}/3`)
      .set('Authorization', bearer(PATIENT))
      .send({ address: 'Pokhara' });

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'Patient not found');
  });
});

describe('DELETE /api/v1/patient/:id', () => {
  it('returns 200 and sends the URL id to user-service', async () => {
    clients.patient.deletePatientProfile = grpcReply({ success: true });

    const res = await request(app).delete(`${BASE}/3`).set('Authorization', bearer(PATIENT));

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'Patient profile deleted successfully');
    assert.deepEqual(res.body.data, { success: true });
    assert.deepEqual(requestOf(clients.patient.deletePatientProfile), { id: 3 });
  });

  it('returns 404 when user-service cannot find the profile', async () => {
    clients.patient.deletePatientProfile = grpcFail(grpcError(5, 'Patient not found'));

    const res = await request(app).delete(`${BASE}/3`).set('Authorization', bearer(PATIENT));

    assert.equal(res.status, 404);
    assert.equal(res.body.reason, 'Patient not found');
  });
});

describe('GET /api/v1/patient', () => {
  it('returns 200 with patient profiles and pagination', async () => {
    const patients = [{ id: 1 }, { id: 2 }];
    const pagination = { total: 2, offset: 0, limit: 10 };
    clients.patient.getAllPatientProfile = grpcReply({ patients, pagination });

    const res = await request(app).get(BASE);

    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'All patient profiles retrieved successfully');
    assert.deepEqual(res.body.data, patients);
    assert.deepEqual(res.body.pagination, pagination);
    assert.deepEqual(requestOf(clients.patient.getAllPatientProfile), { offset: 0, limit: 10 });
  });

  it('returns 503 with details when user-service is unavailable', async () => {
    clients.patient.getAllPatientProfile = grpcFail(grpcError(14, 'Service unavailable'));

    const res = await request(app).get(BASE);

    assert.equal(res.status, 503);
    assert.equal(res.body.message, 'SERVICE_UNAVAILABLE');
    assert.equal(res.body.reason, 'Service unavailable');
  });
});

describe('Unknown routes', () => {
  it('returns 404 for a route that does not exist', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    assert.equal(res.status, 404);
  });
});
