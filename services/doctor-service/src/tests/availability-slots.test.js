import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildAvailabilitySlots } from '../utils/availability-slots.js';

describe('buildAvailabilitySlots', () => {
  it('only creates complete slots when the package duration does not divide availability', () => {
    const result = buildAvailabilitySlots({
      availabilities: [{ start_time: '05:00:00', end_time: '06:00:00', status: 'AVAILABLE' }],
      appointments: [],
      durationMinutes: 40,
      date: '2030-01-02',
      today: '2030-01-01',
      currentTime: '12:00:00',
    });

    assert.deepEqual(result, {
      booked: [],
      available: [{ start_time: '05:00', end_time: '05:40' }],
    });
  });

  it('marks only appointment-overlapping slots as booked', () => {
    const result = buildAvailabilitySlots({
      availabilities: [{ start_time: '13:00:00', end_time: '14:30:00', status: 'AVAILABLE' }],
      appointments: [{ start_time: '13:30:00', end_time: '14:00:00' }],
      durationMinutes: 30,
      date: '2030-01-02',
      today: '2030-01-01',
      currentTime: '12:00:00',
    });

    assert.deepEqual(result, {
      booked: [{ start_time: '13:30', end_time: '14:00' }],
      available: [
        { start_time: '13:00', end_time: '13:30' },
        { start_time: '14:00', end_time: '14:30' },
      ],
    });
  });
});
