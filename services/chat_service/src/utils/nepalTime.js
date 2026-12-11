import { AppError } from '../../../../shared/utils/AppError.js';

export const NEPAL_UTC_OFFSET = '+05:45';

export const normalizeTimeString = (timeValue) => {
  const str = String(timeValue || '').trim();
  if (/^\d{2}:\d{2}$/.test(str)) {
    return `${str}:00`;
  }
  if (/^\d{2}:\d{2}:\d{2}$/.test(str)) {
    return str;
  }
  throw new AppError(13, 'Invalid appointment time format');
};

export const normalizeDateString = (dateValue) => {
  if (dateValue instanceof Date) {
    return dateValue.toISOString().slice(0, 10);
  }
  const str = String(dateValue || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }
  throw new AppError(13, 'Invalid appointment date format');
};

export const toNepalTimestampMs = (appointmentDate, timeValue) => {
  const dateStr = normalizeDateString(appointmentDate);
  const timeStr = normalizeTimeString(timeValue);
  const timestamp = Date.parse(`${dateStr}T${timeStr}${NEPAL_UTC_OFFSET}`);

  if (!Number.isFinite(timestamp)) {
    throw new AppError(13, 'Invalid appointment schedule timestamp');
  }

  return timestamp;
};

export const formatNepalDateTime = (nowMs = Date.now()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(nowMs));

  const v = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${v.year}-${v.month}-${v.day} ${v.hour}:${v.minute}:${v.second}`;
};
