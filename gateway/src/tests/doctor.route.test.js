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
} from './helpers/setup.js';

const app = await loadApp();

const URL = '/api/v1/doctor/applyRole';
const PATIENT = { userId: 7, role: 'PATIENT' };

const validBody = () => ({
  specialization_id: 2,
  license_number: 'NMC-12345',
  qualification: 'MBBS, MD',
  experience_years: 5,
  graduated_from: 'Tribhuvan University',
  bio: 'Cardiologist with 5 years of experience',
});

const doctorServiceReply = (data) => ({
  status: 201,
  message: 'Doctor profile created',
  data: JSON.stringify(data),
});

describe('POST /api/v1/doctor/applyRole - access control', () => {
  it('returns 401 when no token is sent', async () => {
    const res = await request(app).post(URL).send(validBody());

    assert.equal(res.status, 401);
    assert.equal(res.body.reason, 'Access Token Missing');
  });

  it('returns 401 for an expired token', async () => {
    const res = await request(app)
      .post(URL)
      .set('Authorization', expiredBearer(PATIENT))
      .send(validBody());

    assert.equal(res.status, 401);
    assert.equal(res.body.reason, 'Token Expired');
  });

  for (const role of ['ADMIN', 'DOCTOR']) {
    it(`returns 403 for a ${role} user (only PATIENT can apply)`, async () => {
      const res = await request(app)
        .post(URL)
        .set('Authorization', bearer({ role }))
        .send(validBody());

      assert.equal(res.status, 403);
    });
  }
});

describe('POST /api/v1/doctor/applyRole - validation', () => {
  const post = (body) => request(app).post(URL).set('Authorization', bearer(PATIENT)).send(body);

  const fieldsIn = (res) => res.body.reason.map((issue) => issue.field);

  it('returns 400 listing every missing required field', async () => {
    const res = await post({});

    assert.equal(res.status, 400);
    assert.equal(res.body.sucess, false);
    assert.equal(res.body.message, 'Validation Failed');
    for (const field of [
      'specialization_id',
      'license_number',
      'qualification',
      'experience_years',
      'graduated_from',
    ]) {
      assert.ok(fieldsIn(res).includes(field), `expected an error for ${field}`);
    }
  });

  const invalidCases = [
    ['specialization_id is a string', { specialization_id: '2' }, 'specialization_id'],
    ['specialization_id is negative', { specialization_id: -1 }, 'specialization_id'],
    ['specialization_id is a decimal', { specialization_id: 1.5 }, 'specialization_id'],
    ['license_number is blank', { license_number: '   ' }, 'license_number'],
    ['license_number is too long', { license_number: 'X'.repeat(31) }, 'license_number'],
    ['qualification is empty', { qualification: '' }, 'qualification'],
    ['experience_years is negative', { experience_years: -2 }, 'experience_years'],
    ['experience_years is a decimal', { experience_years: 2.5 }, 'experience_years'],
    ['graduated_from is too long', { graduated_from: 'U'.repeat(256) }, 'graduated_from'],
    ['bio is an empty string', { bio: '' }, 'bio'],
  ];

  for (const [name, override, field] of invalidCases) {
    it(`returns 400 when ${name}`, async () => {
      clients.doctor.createDoctorProfile = grpcReply(doctorServiceReply({}));

      const res = await post({ ...validBody(), ...override });

      assert.equal(res.status, 400);
      assert.deepEqual(fieldsIn(res), [field]);
      assert.equal(clients.doctor.createDoctorProfile.mock.callCount(), 0);
    });
  }

  it('accepts a request without bio', async () => {
    clients.doctor.createDoctorProfile = grpcReply(doctorServiceReply({ id: 1 }));
    const { bio: _bio, ...body } = validBody();

    const res = await post(body);

    assert.equal(res.status, 201);
  });

  it('accepts bio: null', async () => {
    clients.doctor.createDoctorProfile = grpcReply(doctorServiceReply({ id: 1 }));

    const res = await post({ ...validBody(), bio: null });

    assert.equal(res.status, 201);
  });

  it('trims strings and strips unknown fields before calling doctor-service', async () => {
    clients.doctor.createDoctorProfile = grpcReply(doctorServiceReply({ id: 1 }));

    await post({ ...validBody(), license_number: '  NMC-12345  ', is_verified: true });

    const sent = requestOf(clients.doctor.createDoctorProfile);
    assert.equal(sent.license_number, 'NMC-12345');
    assert.equal('is_verified' in sent, false);
  });
});

describe('POST /api/v1/doctor/applyRole - doctor-service calls', () => {
  const post = (body) => request(app).post(URL).set('Authorization', bearer(PATIENT)).send(body);

  it('returns the status and message from doctor-service and parses its JSON data', async () => {
    const doctor = { id: 10, license_number: 'NMC-12345' };
    clients.doctor.createDoctorProfile = grpcReply(doctorServiceReply(doctor));

    const res = await post(validBody());

    assert.equal(res.status, 201);
    assert.equal(res.body.sucess, true);
    assert.equal(res.body.message, 'Doctor profile created');
    assert.deepEqual(res.body.data, doctor);
    assert.deepEqual(requestOf(clients.doctor.createDoctorProfile), validBody());
  });

  it('returns 502 with details when doctor-service fails', async () => {
    clients.doctor.createDoctorProfile = grpcFail(grpcError(6, 'License already registered'));

    const res = await post(validBody());

    assert.equal(res.status, 502);
    assert.equal(res.body.status, 'error');
    assert.equal(res.body.message, 'Unable to create doctor profile');
    assert.equal(res.body.details, 'License already registered');
  });

  it('returns 502 when doctor-service returns data that is not valid JSON', async () => {
    clients.doctor.createDoctorProfile = grpcReply({
      status: 201,
      message: 'ok',
      data: 'not-json',
    });

    const res = await post(validBody());

    assert.equal(res.status, 502);
  });
});
