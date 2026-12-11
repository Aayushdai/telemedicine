import { AppError } from '../../../../shared/utils/AppError.js';

const MAX_MESSAGE_LENGTH = 5000;
const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

export const parsePositiveInt = (value, fieldName = 'id') => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(3, `Invalid ${fieldName}`);
  }
  return parsed;
};

export const validateMessageContent = (content) => {
  if (typeof content !== 'string') {
    throw new AppError(3, 'Message content must be a string');
  }

  const trimmed = content.trim();
  if (!trimmed) {
    throw new AppError(3, 'Message content cannot be empty');
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    throw new AppError(3, `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
  }

  return trimmed;
};

export const validatePagination = ({ limit, offset } = {}) => {
  const parsedOffset =
    offset === undefined || offset === null || offset === '' ? 0 : Number(offset);
  const parsedLimit =
    limit === undefined || limit === null || limit === '' ? DEFAULT_LIMIT : Number(limit);

  if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
    throw new AppError(3, 'Invalid pagination offset');
  }

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > MAX_LIMIT) {
    throw new AppError(3, `Pagination limit must be between 1 and ${MAX_LIMIT}`);
  }

  return {
    limit: parsedLimit,
    offset: parsedOffset,
  };
};
