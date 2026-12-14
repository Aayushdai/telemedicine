import { beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockProfile;
let mockAppointment;
let doctorReply;

const UserProfileMock = {
  findOne: mock.fn(async () => mockProfile),
};
const AppointmentMock = {
  findByPk: mock.fn(async () => mockAppointment),
};
const doctorClientMock = {
  createPackageReviewInDoctorService: mock.fn(async () => doctorReply),
  updatePackageReviewInDoctorService: mock.fn(async () => doctorReply),
  deletePackageReviewInDoctorService: mock.fn(async () => doctorReply),
};

const serviceUrl = new URL('../services/packageReview.service.js', import.meta.url);
mock.module(new URL('../models/index.js', serviceUrl).href, {
  exports: { UserProfile: UserProfileMock, Appointment: AppointmentMock },
});
mock.module(new URL('../grpc/clients/doctor.client.js', serviceUrl).href, {
  exports: doctorClientMock,
});

const { createPackageReview, updatePackageReview, deletePackageReview } = await import(
  serviceUrl.href
);
const { grpcErrorHandler } = await import(
  new URL('../../../../shared/utils/grpcErrorHandler.js', import.meta.url).href
);

beforeEach(() => {
  mockProfile = { id: 15 };
  mockAppointment = {
    id: 40,
    patient_id: 15,
    package_id: 7,
    status: 'COMPLETED',
  };
  doctorReply = { status: 201, message: 'ok', data: '{}' };

  UserProfileMock.findOne.mock.resetCalls();
  AppointmentMock.findByPk.mock.resetCalls();
  for (const fn of Object.values(doctorClientMock)) fn.mock.resetCalls();
});

describe('user-service packageReview.service', () => {
  it('forwards createPackageReview to doctor-service when appointment is COMPLETED and owned by patient', async () => {
    await createPackageReview({
      user_id: 101,
      package_id: 7,
      appointment_id: 40,
      rating: 5,
      review: 'Great doctor',
    });

    assert.equal(doctorClientMock.createPackageReviewInDoctorService.mock.callCount(), 1);
    assert.deepEqual(
      doctorClientMock.createPackageReviewInDoctorService.mock.calls[0].arguments[0],
      {
        package_id: 7,
        appointment_id: 40,
        patient_id: 15,
        rating: 5,
        review: 'Great doctor',
      },
    );
  });

  it('rejects review when appointment is not COMPLETED or belongs to another patient', async () => {
    mockAppointment.status = 'CONFIRMED';
    await assert.rejects(
      createPackageReview({
        user_id: 101,
        package_id: 7,
        appointment_id: 40,
        rating: 5,
        review: 'Too early',
      }),
      (err) => err.statusCode === 7 && /completed/i.test(err.message),
    );

    mockAppointment.status = 'COMPLETED';
    mockAppointment.patient_id = 999;
    await assert.rejects(
      createPackageReview({
        user_id: 101,
        package_id: 7,
        appointment_id: 40,
        rating: 5,
        review: 'Not mine',
      }),
      (err) => err.statusCode === 7 && /not authorized/i.test(err.message),
    );
    assert.equal(doctorClientMock.createPackageReviewInDoctorService.mock.callCount(), 0);
  });

  it('forwards update and delete with resolved patient_id', async () => {
    await updatePackageReview({ user_id: 101, review_id: 9, rating: 4, review: 'Updated' });
    await deletePackageReview({ user_id: 101, review_id: 9 });

    assert.deepEqual(
      doctorClientMock.updatePackageReviewInDoctorService.mock.calls[0].arguments[0],
      {
        review_id: 9,
        patient_id: 15,
        rating: 4,
        review: 'Updated',
      },
    );
    assert.deepEqual(
      doctorClientMock.deletePackageReviewInDoctorService.mock.calls[0].arguments[0],
      {
        review_id: 9,
        patient_id: 15,
      },
    );
  });

  it('grpcErrorHandler preserves downstream gRPC error codes and details', () => {
    let captured;
    grpcErrorHandler(
      Object.assign(new Error('5 NOT_FOUND: Review not found'), {
        code: 5,
        details: 'Review not found',
      }),
      (err) => {
        captured = err;
      },
    );
    assert.deepEqual(captured, { code: 5, message: 'Review not found' });
  });
});
