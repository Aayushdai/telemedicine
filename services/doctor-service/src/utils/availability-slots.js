import { createPagination } from '../../../../shared/utils/pagination.js';

const timeToSeconds = (time) => {
  const [hours, minutes, seconds = '0'] = time.split(':');
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
};

const secondsToTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const formatted = [hours, minutes].map((part) => String(part).padStart(2, '0'));
  if (seconds % 60 !== 0) {
    formatted.push(String(seconds % 60).padStart(2, '0'));
  }
  return formatted.join(':');
};

export const buildAvailabilitySlots = ({
  availabilities,
  appointments,
  durationMinutes,
  date,
  today,
  currentTime,
}) => {
  const booked = [];
  const available = [];
  const durationSeconds = durationMinutes * 60;
  const currentTimeSeconds = timeToSeconds(currentTime);

  for (const availability of availabilities) {
    const availabilityStart = timeToSeconds(availability.start_time);
    const availabilityEnd = timeToSeconds(availability.end_time);

    for (
      let slotStart = availabilityStart;
      slotStart + durationSeconds <= availabilityEnd;
      slotStart += durationSeconds
    ) {
      if (date === today && slotStart <= currentTimeSeconds) {
        continue;
      }

      const slotEnd = slotStart + durationSeconds;
      const slot = {
        start_time: secondsToTime(slotStart),
        end_time: secondsToTime(slotEnd),
      };
      const hasAppointment = appointments.some(
        (appointment) =>
          timeToSeconds(appointment.start_time) < slotEnd &&
          timeToSeconds(appointment.end_time) > slotStart,
      );

      if (availability.status === 'BOOKED' || hasAppointment) {
        booked.push(slot);
      } else {
        available.push(slot);
      }
    }
  }

  return { booked, available };
};

export const getAvailabilityDatePage = ({ availabilityDates, offset, limit, now = new Date() }) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const today = `${values.year}-${values.month}-${values.day}`;
  const currentTime = `${values.hour}:${values.minute}:${values.second}`;
  const futureAvailabilityDates = availabilityDates.filter(({ available_date }) => {
    const date =
      typeof available_date === 'string'
        ? available_date
        : available_date.toISOString().slice(0, 10);
    return date >= today;
  });
  const latestDateValue = futureAvailabilityDates.at(-1)?.available_date;
  const latestDate =
    typeof latestDateValue === 'string'
      ? latestDateValue
      : latestDateValue?.toISOString().slice(0, 10);
  const total = latestDate
    ? Math.floor(
        (Date.parse(`${latestDate}T00:00:00.000Z`) - Date.parse(`${today}T00:00:00.000Z`)) /
          86400000,
      ) + 1
    : 0;
  const dates = Array.from(
    { length: Math.max(0, Math.min(limit, total - offset)) },
    (_value, index) => {
      const date = new Date(`${today}T00:00:00.000Z`);
      date.setUTCDate(date.getUTCDate() + offset + index);
      return date.toISOString().slice(0, 10);
    },
  );

  return { today, currentTime, total, dates, limit, offset };
};

export const buildPackageAvailabilityPage = ({
  page,
  availabilities,
  appointments,
  durationMinutes,
}) => {
  const days = page.dates.map((date) => ({
    date,
    ...buildAvailabilitySlots({
      availabilities: availabilities.filter((availability) => availability.available_date === date),
      appointments: appointments.filter((appointment) => appointment.appointment_date === date),
      durationMinutes,
      date,
      today: page.today,
      currentTime: page.currentTime,
    }),
  }));

  return {
    days,
    pagination: createPagination(page.total, days, page.limit, page.offset),
  };
};
