import { beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockSummaryResult;

const reviewRepoMock = {
  createPackageReviewRecord: mock.fn(async (data) => ({
    id: 1,
    ...data,
    created_at: new Date('2026-12-14T00:00:00.000Z'),
    updated_at: new Date('2026-12-14T00:00:00.000Z'),
  })),
  updatePackageReviewRecord: mock.fn(async (data) => ({
    id: data.review_id,
    package_id: 7,
    appointment_id: 40,
    ...data,
    created_at: new Date('2026-12-14T00:00:00.000Z'),
    updated_at: new Date('2026-12-14T01:00:00.000Z'),
  })),
  deletePackageReviewRecord: mock.fn(async ({ review_id }) => ({ id: review_id, package_id: 7 })),
  getPackageReviewsWithSummary: mock.fn(async () => mockSummaryResult),
  getPackagesReviewSummaryBatch: mock.fn(
    async () => new Map([[7, { average: 4.5, total_reviews: 2 }]]),
  ),
};

const doctorPkgRepoMock = {
  getDoctorPackageById: mock.fn(async (id) => (Number(id) === 7 ? { id: 7 } : null)),
};

const serviceUrl = new URL('../services/package-review.service.js', import.meta.url);
mock.module(new URL('../repositories/package-review.repo.js', serviceUrl).href, {
  exports: reviewRepoMock,
});
mock.module(new URL('../repositories/doctor.packages.js', serviceUrl).href, {
  exports: doctorPkgRepoMock,
});

const {
  createPackageReview,
  updatePackageReview,
  deletePackageReview,
  getPackageReviewSection,
  getReviewSummaryByPackageIds,
} = await import(serviceUrl.href);

beforeEach(() => {
  mockSummaryResult = {
    average: 4.5,
    total_reviews: 2,
    count: 2,
    rows: [
      {
        id: 2,
        package_id: 7,
        appointment_id: 41,
        rating: 5,
        review: 'Excellent',
        created_at: new Date('2026-12-14T02:00:00.000Z'),
        updated_at: new Date('2026-12-14T02:00:00.000Z'),
      },
      {
        id: 1,
        package_id: 7,
        appointment_id: 40,
        rating: 4,
        review: 'Helpful',
        created_at: new Date('2026-12-14T01:00:00.000Z'),
        updated_at: new Date('2026-12-14T01:00:00.000Z'),
      },
    ],
  };

  for (const fn of Object.values(reviewRepoMock)) fn.mock.resetCalls();
});

describe('doctor-service package-review.service', () => {
  it('validates rating 1-5 and non-empty review text on create and update', async () => {
    const created = await createPackageReview({
      package_id: 7,
      appointment_id: 40,
      patient_id: 15,
      rating: 5,
      review: '  Great care  ',
    });
    assert.equal(created.rating, 5);
    assert.equal(created.review, 'Great care');

    await assert.rejects(
      createPackageReview({
        package_id: 7,
        appointment_id: 40,
        patient_id: 15,
        rating: 6,
        review: 'Invalid',
      }),
      (err) => err.statusCode === 3 && /1 and 5/i.test(err.message),
    );

    await assert.rejects(
      updatePackageReview({ review_id: 1, patient_id: 15, rating: 4, review: '   ' }),
      (err) => err.statusCode === 3 && /required/i.test(err.message),
    );
  });

  it('returns average, total_reviews, paginated reviews, summary batch, and supports delete', async () => {
    const section = await getPackageReviewSection({ package_id: 7, offset: 0, limit: 10 });
    assert.equal(section.data.average, 4.5);
    assert.equal(section.data.total_reviews, 2);
    assert.equal(section.data.reviews.length, 2);
    assert.equal(section.pagination.total, 2);

    const summaryMap = await getReviewSummaryByPackageIds([7]);
    assert.deepEqual(summaryMap.get(7), { average: 4.5, total_reviews: 2 });

    const deleted = await deletePackageReview({ review_id: 1, patient_id: 15 });
    assert.deepEqual(deleted, { id: 1, package_id: 7 });
  });
});
