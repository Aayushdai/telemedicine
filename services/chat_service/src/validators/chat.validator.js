import { z } from 'zod';
import { AppError } from '../../../../shared/utils/AppError.js';

const MAX_MESSAGE_LENGTH = 5000;
const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

export const positiveIntSchema = z
  .union([z.number(), z.string().trim().min(1)])
  .pipe(z.coerce.number().int().positive());

export const messageContentSchema = z
  .string({ error: 'Message content must be a string' })
  .trim()
  .min(1, 'Message content cannot be empty')
  .max(MAX_MESSAGE_LENGTH, `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`);

const emptyToDefault = (defaultValue) => (value) =>
  value === undefined || value === null || value === '' ? defaultValue : value;

export const paginationSchema = z.object({
  offset: z.preprocess(
    emptyToDefault(0),
    z.coerce.number().int('Invalid pagination offset').min(0, 'Invalid pagination offset'),
  ),
  limit: z.preprocess(
    emptyToDefault(DEFAULT_LIMIT),
    z.coerce
      .number()
      .int(`Pagination limit must be between 1 and ${MAX_LIMIT}`)
      .min(1, `Pagination limit must be between 1 and ${MAX_LIMIT}`)
      .max(MAX_LIMIT, `Pagination limit must be between 1 and ${MAX_LIMIT}`),
  ),
});

export const parsePositiveInt = (value, fieldName = 'id') => {
  const result = positiveIntSchema.safeParse(value);
  if (!result.success) {
    throw new AppError(3, `Invalid ${fieldName}`);
  }
  return result.data;
};

export const validateMessageContent = (content) => {
  const result = messageContentSchema.safeParse(content);
  if (!result.success) {
    throw new AppError(3, result.error.issues[0]?.message || 'Invalid message content');
  }
  return result.data;
};

export const validatePagination = (query = {}) => {
  const result = paginationSchema.safeParse(query ?? {});
  if (!result.success) {
    throw new AppError(3, result.error.issues[0]?.message || 'Invalid pagination parameters');
  }
  return result.data;
};
