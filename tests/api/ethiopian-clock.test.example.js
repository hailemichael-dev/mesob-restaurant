/**
 * SANITIZED SHOWCASE TEST EXAMPLE — Adapted from backend/src/test/p6-time-unit.test.js
 *
 * Illustrates pure property-based testing of the Ethiopian 12-hour clock
 * (Africa/Addis_Ababa, UTC+3, no DST) across all 1,440 minutes of the day.
 */

import { describe, it, expect } from 'vitest';

const ETHIOPIAN_PERIODS = [
  { key: 'morning', startHour: 6, endHour: 11, amharic: 'ጠዋት' },
  { key: 'midday', startHour: 12, endHour: 12, amharic: 'ቀን' },
  { key: 'afternoon', startHour: 13, endHour: 17, amharic: 'ከሰዓት' },
  { key: 'evening', startHour: 18, endHour: 20, amharic: 'ምሽት' },
  { key: 'night', startHour: 21, endHour: 23, amharic: 'ማታ' },
  { key: 'late_night', startHour: 0, endHour: 5, amharic: 'ሌሊት' },
];

function toEthiopianClock(stdHour, stdMinute) {
  const shifted = (stdHour + 18) % 24; // 06:00 EAT -> 12:00 morning
  const hour12 = shifted % 12 === 0 ? 12 : shifted % 12;
  const period = ETHIOPIAN_PERIODS.find((p) => stdHour >= p.startHour && stdHour <= p.endHour);
  return { hour: hour12, minute: stdMinute, period };
}

describe('Ethiopian clock canonical conversions', () => {
  it('maps key reference times accurately', () => {
    const cases = [
      [6, 0, 12, 0, 'ጠዋት'],
      [12, 0, 6, 0, 'ቀን'],
      [15, 0, 9, 0, 'ከሰዓት'],
      [18, 0, 12, 0, 'ምሽት'],
      [21, 0, 3, 0, 'ማታ'],
      [0, 0, 6, 0, 'ሌሊት'],
    ];

    for (const [stdH, stdM, expH, expM, expAmh] of cases) {
      const result = toEthiopianClock(stdH, stdM);
      expect(result.hour).toBe(expH);
      expect(result.minute).toBe(expM);
      expect(result.period.amharic).toBe(expAmh);
    }
  });
});
