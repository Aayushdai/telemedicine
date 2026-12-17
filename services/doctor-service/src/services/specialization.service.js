import {
  getSpecializations as getSpecializationsRepository,
  addSpecialization as addSpecializationRepository,
  updateSpecializationDescription,
  deleteSpecialization as deleteSpecializationRepository,
} from '../repositories/specialization.repository.js';

import { createPagination } from '../../../../shared/utils/pagination.js';
import logger from '../../../../shared/utils/logger.js';

export const getSpecializations = async (data) => {
  const { count, rows } = await getSpecializationsRepository(data);

  logger.info('Specializations retrieved successfully', {
    resultCount: rows.length,
    totalCount: count,
  });

  return {
    data: rows,
    pagination: createPagination(count, rows, data.limit, data.offset),
  };
};

export const addSpecialization = async (data) => {
  const specialization = await addSpecializationRepository(data);

  logger.info('Specialization added successfully', {
    specializationId: specialization.id,
  });

  return specialization;
};

export const updateSpecialization = async (data) => {
  const specialization = await updateSpecializationDescription(data);

  logger.info('Specialization updated successfully', {
    specializationId: data.id,
  });

  return specialization;
};

export const deleteSpecialization = async (data) => {
  const result = await deleteSpecializationRepository(data);

  logger.info('Specialization deleted successfully', {
    specializationId: data.id,
  });

  return result;
};
