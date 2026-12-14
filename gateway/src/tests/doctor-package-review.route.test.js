import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { clients, loadApp, grpcReply, requestOf, bearer } from './helpers/setup.js';

const app = await loadApp();

describe('Doctor Package Detail & Reviews API', () => {
  it('GET /api/v1/doctor-packages/:packageId returns package without reviews', async () => {
    const pkg = {
      id: 7,
      title: 'General Consultation',
    };
    clients.doctor.getDoctorPackageById = grpcReply({
      status: '200',
      message: 'Doctor package retrieved successfully',
      data: JSON.stringify(pkg),
    });

    const res = await request(app).get('/api/v1/doctor-packages/7');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.id, 7);
    assert.equal('review' in res.body.data, false);
    assert.deepEqual(requestOf(clients.doctor.getDoctorPackageById), {
      package_id: 7,
    });
  });

  it('GET /api/v1/doctor-packages/:packageId/reviews returns paginated reviews with average', async () => {
    const reviewData = {
      average: 4.5,
      total_reviews: 2,
      reviews: [{ id: 1, rating: 5, review: 'Great' }],
    };
    const pagination = {
      total: 2,
      limit: 5,
      offset: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    };
    clients.doctor.getPackageReviews = grpcReply({
      status: '200',
      message: 'Package reviews retrieved successfully',
      data: JSON.stringify(reviewData),
      pagination,
    });

    const res = await request(app).get('/api/v1/doctor-packages/7/reviews?offset=0&limit=5');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.average, 4.5);
    assert.equal(res.body.data.reviews.length, 1);
    assert.deepEqual(res.body.pagination, pagination);
    assert.deepEqual(requestOf(clients.doctor.getPackageReviews), {
      package_id: 7,
      offset: 0,
      limit: 5,
    });
  });

  it('POST /api/v1/doctor-packages/:packageId/reviews sends request to user-service for PATIENT', async () => {
    clients.user.createPackageReview = grpcReply({
      status: 201,
      message: 'Review submitted successfully',
      data: JSON.stringify({ id: 1, rating: 5, review: 'Great doctor' }),
    });

    const res = await request(app)
      .post('/api/v1/doctor-packages/7/reviews')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }))
      .send({ appointment_id: 40, rating: 5, review: 'Great doctor' });

    assert.equal(res.status, 201);
    assert.deepEqual(requestOf(clients.user.createPackageReview), {
      user_id: 101,
      package_id: 7,
      appointment_id: 40,
      rating: 5,
      review: 'Great doctor',
    });

    const badRating = await request(app)
      .post('/api/v1/doctor-packages/7/reviews')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }))
      .send({ appointment_id: 40, rating: 7, review: 'Invalid' });
    assert.equal(badRating.status, 400);
  });

  it('PATCH & DELETE /api/v1/doctor-packages/reviews/:reviewId forward to user-service', async () => {
    clients.user.updatePackageReview = grpcReply({
      status: 200,
      message: 'Review updated successfully',
      data: JSON.stringify({ id: 9, rating: 4, review: 'Updated' }),
    });
    clients.user.deletePackageReview = grpcReply({
      status: 200,
      message: 'Review deleted successfully',
      data: JSON.stringify({ id: 9, package_id: 7 }),
    });

    const patchRes = await request(app)
      .patch('/api/v1/doctor-packages/reviews/9')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }))
      .send({ rating: 4, review: 'Updated' });
    assert.equal(patchRes.status, 200);
    assert.deepEqual(requestOf(clients.user.updatePackageReview), {
      user_id: 101,
      review_id: 9,
      rating: 4,
      review: 'Updated',
    });

    const deleteRes = await request(app)
      .delete('/api/v1/doctor-packages/reviews/9')
      .set('Authorization', bearer({ userId: 101, role: 'PATIENT' }));
    assert.equal(deleteRes.status, 200);
    assert.deepEqual(requestOf(clients.user.deletePackageReview), {
      user_id: 101,
      review_id: 9,
    });
  });
});
