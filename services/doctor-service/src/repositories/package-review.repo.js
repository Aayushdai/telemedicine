import { col, fn } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';
import { DoctorPackage, PackageReview } from '../models/index.js';

export const createPackageReviewRecord = async ({
  package_id,
  appointment_id,
  patient_id,
  rating,
  review,
}) =>
  sequelize.transaction(async (transaction) => {
    const doctorPackage = await DoctorPackage.findByPk(package_id, { transaction });
    if (!doctorPackage) {
      throw new AppError(5, 'Doctor package not found');
    }

    const existing = await PackageReview.findOne({
      where: { appointment_id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existing) {
      throw new AppError(6, 'You have already reviewed this appointment');
    }

    try {
      return await PackageReview.create(
        {
          package_id,
          appointment_id,
          patient_id,
          rating,
          review,
        },
        { transaction },
      );
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new AppError(6, 'You have already reviewed this appointment');
      }
      throw error;
    }
  });

export const updatePackageReviewRecord = async ({ review_id, patient_id, rating, review }) =>
  sequelize.transaction(async (transaction) => {
    const existing = await PackageReview.findByPk(review_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!existing) {
      throw new AppError(5, 'Review not found');
    }

    if (Number(existing.patient_id) !== Number(patient_id)) {
      throw new AppError(7, 'You are not authorized to update this review');
    }

    return existing.update({ rating, review }, { transaction });
  });

export const deletePackageReviewRecord = async ({ review_id, patient_id }) =>
  sequelize.transaction(async (transaction) => {
    const existing = await PackageReview.findByPk(review_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!existing) {
      throw new AppError(5, 'Review not found');
    }

    if (Number(existing.patient_id) !== Number(patient_id)) {
      throw new AppError(7, 'You are not authorized to delete this review');
    }

    await existing.destroy({ transaction });
    return { id: existing.id, package_id: existing.package_id };
  });

export const getPackageReviewsWithSummary = async (packageId, { limit, offset }) => {
  const [summary, listResult] = await Promise.all([
    PackageReview.findOne({
      attributes: [
        [fn('COUNT', col('id')), 'total_reviews'],
        [fn('COALESCE', fn('SUM', col('rating')), 0), 'rating_sum'],
      ],
      where: { package_id: packageId },
      raw: true,
    }),
    PackageReview.findAndCountAll({
      where: { package_id: packageId },
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit,
      offset,
    }),
  ]);

  const totalReviews = Number(summary?.total_reviews ?? 0);
  const ratingSum = Number(summary?.rating_sum ?? 0);
  const average = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(2)) : 0;

  return {
    average,
    total_reviews: totalReviews,
    count: listResult.count,
    rows: listResult.rows,
  };
};

export const getPackagesReviewSummaryBatch = async (packageIds) => {
  if (!packageIds.length) {
    return new Map();
  }

  const rows = await PackageReview.findAll({
    attributes: [
      'package_id',
      [fn('COUNT', col('id')), 'total_reviews'],
      [fn('COALESCE', fn('SUM', col('rating')), 0), 'rating_sum'],
    ],
    where: { package_id: packageIds },
    group: ['package_id'],
    raw: true,
  });

  return new Map(
    rows.map((row) => {
      const totalReviews = Number(row.total_reviews ?? 0);
      const ratingSum = Number(row.rating_sum ?? 0);
      const average = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(2)) : 0;

      return [Number(row.package_id), { average, total_reviews: totalReviews }];
    }),
  );
};
