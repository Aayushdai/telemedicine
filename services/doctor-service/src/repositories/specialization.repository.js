import { AppError } from '../../../../shared/utils/AppError.js';
import sequelize from '../../../../shared/config/database.js';
import DoctorApplication from '../models/DoctorApplication.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Specialization from '../models/Specialization.js';

export const getSpecializations = async (data) => {
  return await Specialization.findAndCountAll({
    attributes: ['id', 'name', 'description'],
    offset: data.offset,
    limit: data.limit,
    order: [['id', 'ASC']],
  });
};

export const addSpecialization = async (data) => {
  return await Specialization.create({
    name: data.name,
    description: data.description,
  });
};

export const updateSpecializationDescription = async (data) => {
  return await sequelize.transaction(async (transaction) => {
    const specialization = await Specialization.findByPk(data.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!specialization) {
      throw new AppError(5, 'Specialization not found');
    }

    return await specialization.update({ description: data.description }, { transaction });
  });
};

export const deleteSpecialization = async (data) => {
  return await sequelize.transaction(async (transaction) => {
    const specialization = await Specialization.findByPk(data.id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!specialization) {
      throw new AppError(5, 'Specialization not found');
    }

    const applicationCount = await DoctorApplication.count({
      where: { specialization_id: data.id },
      transaction,
    });
    const profileCount = await DoctorProfile.count({
      where: { specialization_id: data.id },
      transaction,
    });

    if (applicationCount > 0 || profileCount > 0) {
      throw new AppError(6, 'Cannot delete a specialization that is in use');
    }

    await specialization.destroy({ transaction });
    return 1;
  });
};
