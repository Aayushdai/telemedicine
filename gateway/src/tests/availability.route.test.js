import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import request from 'supertest';
import { bearer, clients, grpcReply, loadApp, requestOf } from './helpers/setup.js';

const URL = '/api/v1/availability';
let app;

before(async () => {
  app = await loadApp();
});

describe(`GET ${URL}`, () => {
  it('returns paged package availability and forwards the authenticated patient', async () => {
    clients.availability.getPackageAvailability = grpcReply({
      status: 200,
      message: 'Package availability retrieved successfully',
      data: JSON.stringify([
        {
          date: '2030-01-02',
          booked: [{ start_time: '13:00', end_time: '13:30' }],
          available: [{ start_time: '13:30', end_time: '14:00' }],
        },
      ]),
      pagination: {
        total: 4,
        limit: 1,
        offset: 1,
        hasNextPage: true,
        hasPreviousPage: true,
      },
    });

    const response = await request(app)
      .get(URL)
      .query({ doctor_package_id: 24, offset: 1 })
      .set('Authorization', bearer({ userId: 16, role: 'PATIENT' }));

    assert.equal(response.status, 200);
    assert.deepEqual(response.body.data[0].available, [{ start_time: '13:30', end_time: '14:00' }]);
    assert.equal(response.body.pagination.total, 4);
    assert.deepEqual(requestOf(clients.availability.getPackageAvailability), {
      doctor_package_id: 24,
      user_id: 16,
      role: 'PATIENT',
      offset: 1,
      limit: 1,
    });
  });

  it('requires a package ID when a doctor requests availability', async () => {
    clients.availability.getPackageAvailability = grpcReply({});

    const response = await request(app)
      .get(URL)
      .set('Authorization', bearer({ userId: 32, role: 'DOCTOR' }));

    assert.equal(response.status, 400);
    assert.equal(clients.availability.getPackageAvailability.mock.callCount(), 0);
  });

  it('allows any authenticated role to request availability for a specified package', async () => {
    clients.availability.getPackageAvailability = grpcReply({
      status: 200,
      message: 'Package availability retrieved successfully',
      data: '[]',
      pagination: {
        total: 0,
        limit: 1,
        offset: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });

    const response = await request(app)
      .get(URL)
      .query({ doctor_package_id: 24 })
      .set('Authorization', bearer({ userId: 32, role: 'PHARMACIST' }));

    assert.equal(response.status, 200);
    assert.deepEqual(requestOf(clients.availability.getPackageAvailability), {
      doctor_package_id: 24,
      user_id: 32,
      role: 'PHARMACIST',
      offset: 0,
      limit: 1,
    });
  });
});
