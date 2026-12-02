/**
 * Calendar-day helpers. All dates are handled as "YYYY-MM-DD" strings and
 * compared in UTC so daylight-saving changes can never make a day 23 or 25 hours.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Local calendar date of a Date object, as "YYYY-MM-DD". */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "YYYY-MM-DD" -> local Date at midnight (used to feed the date picker). */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function keyToUtcMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** daysLeft = expiry date minus today, in whole calendar days (negative when past). */
export function daysLeft(expiry: string, today: Date = new Date()): number {
  return Math.round((keyToUtcMs(expiry) - keyToUtcMs(toDateKey(today))) / MS_PER_DAY);
}

/** Human text for a daysLeft value: "today", "in 1 day", "in 3 days", "1 day ago", "2 days ago". */
export function daysText(days: number): string {
  if (days === 0) return 'today';
  const n = Math.abs(days);
  const unit = n === 1 ? 'day' : 'days';
  return days > 0 ? `in ${n} ${unit}` : `${n} ${unit} ago`;
}

/** "2026-12-07" -> "7 Dec 2026" (own formatter so it looks the same on every phone). */
export function formatDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
