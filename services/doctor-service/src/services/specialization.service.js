import {
  getSpecializations as getSpecializationsRepository,
  addSpecialization as addSpecializationRepository,
  updateSpecializationDescription,
  deleteSpecialization as deleteSpecializationRepository,
} from '../repositories/specialization.repository.js';
import { createPagination } from '../../../../shared/utils/pagination.js';

export const getSpecializations = async (data) => {
  const { count, rows } = await getSpecializationsRepository(data);
  return {
    data: rows,
    pagination: createPagination(count, rows, data.limit, data.offset),
  };
};

export const addSpecialization = (data) => addSpecializationRepository(data);

export const updateSpecialization = (data) => updateSpecializationDescription(data);

export const deleteSpecialization = (data) => deleteSpecializationRepository(data);
