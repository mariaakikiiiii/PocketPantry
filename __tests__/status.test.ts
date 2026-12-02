import { getStatus } from '../src/logic/status';
import { daysLeft, daysText } from '../src/logic/dates';
import { RULES } from '../src/config/student';

// Uses MY threshold from src/config/student.ts, so the tests follow my student ID.
const T = RULES.soonThreshold;

describe(`status rule (soon threshold = ${T} days)`, () => {
  test('-1 day -> Expired', () => {
    expect(getStatus(-1, T)).toBe('Expired');
  });

  test('0 days (today) -> Soon', () => {
    expect(getStatus(0, T)).toBe('Soon');
  });

  test(`${T} days (the threshold itself) -> Soon`, () => {
    expect(getStatus(T, T)).toBe('Soon');
  });

  test(`${T + 1} days (threshold + 1) -> OK`, () => {
    expect(getStatus(T + 1, T)).toBe('OK');
  });

  test('far past and far future', () => {
    expect(getStatus(-365, T)).toBe('Expired');
    expect(getStatus(365, T)).toBe('OK');
  });

  test.each([2, 3, 4, 5, 6])('boundaries hold for every possible threshold (%i)', (t) => {
    expect(getStatus(-1, t)).toBe('Expired');
    expect(getStatus(0, t)).toBe('Soon');
    expect(getStatus(t, t)).toBe('Soon');
    expect(getStatus(t + 1, t)).toBe('OK');
  });
});

describe('daysLeft in calendar days', () => {
  // 2 Dec 2026 at 23:30 local time: the clock time must not matter.
  const today = new Date(2026, 11, 2, 23, 30);

  test('same day, yesterday, tomorrow', () => {
    expect(daysLeft('2026-12-02', today)).toBe(0);
    expect(daysLeft('2026-12-01', today)).toBe(-1);
    expect(daysLeft('2026-12-03', today)).toBe(1);
  });

  test('across month and year ends', () => {
    expect(daysLeft('2027-01-01', today)).toBe(30);
    expect(daysLeft('2026-11-30', today)).toBe(-2);
  });

  test('across a daylight-saving change (late March) is still whole days', () => {
    expect(daysLeft('2027-04-05', new Date(2027, 2, 25, 12))).toBe(11);
  });

  test('status of real dates with my threshold', () => {
    const at = (offset: number) => {
      const d = new Date(2026, 11, 2 + offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    expect(getStatus(daysLeft(at(-1), today), T)).toBe('Expired');
    expect(getStatus(daysLeft(at(0), today), T)).toBe('Soon');
    expect(getStatus(daysLeft(at(T), today), T)).toBe('Soon');
    expect(getStatus(daysLeft(at(T + 1), today), T)).toBe('OK');
  });
});

describe('days text', () => {
  test.each([
    [0, 'today'],
    [1, 'in 1 day'],
    [3, 'in 3 days'],
    [-1, '1 day ago'],
    [-2, '2 days ago'],
  ])('%i -> "%s"', (days, text) => {
    expect(daysText(days)).toBe(text);
  });
});
