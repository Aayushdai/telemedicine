import DoctorProfile from '../models/DoctorProfile.js';
import DoctorApplication from '../models/DoctorApplication.js';
import sequelize from '../../../../shared/config/database.js';
import { AppError } from '../../../../shared/utils/AppError.js';

export const updateDoctorRoleApplication = async (data) => {
  const { user_id, applicationId, kyc_status, rejection_reason } = data;

  return await sequelize.transaction(async (transaction) => {
    const application = await DoctorApplication.findByPk(applicationId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!application) throw new AppError(5, 'Doctor Application not found');
    if (application.kyc_status !== 'PENDING') throw new AppError(3, 'Application already reviewd');

    if (kyc_status === 'REJECTED') {
      await application.update(
        {
          kyc_status: 'REJECTED',
          rejection_reason,
          reviewed_at: new Date(),
        },
        { transaction },
      );
      return 0;
    } else if (kyc_status === 'APPROVED') {
      await DoctorProfile.create(
        {
          user_id: application.user_id,
          specialization_id: application.specialization_id,
          license_number: application.license_number,
          qualification: application.qualification,
          experience_years: application.experience_years,
          graduated_from: application.graduated_from,
          bio: application.bio,
        },
        { transaction },
      );

      await application.update(
        {
          kyc_status: 'APPROVED',
          reviewd_at: new Date(),
        },
        { transaction },
      );
      return 1;
    } else {
      throw new AppError(3, 'Invalid application status');
    }
  });
};
