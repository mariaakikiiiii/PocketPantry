/** Status rule (feature 1). */

export type Status = 'Expired' | 'Soon' | 'OK';

export function getStatus(days: number, soonThreshold: number): Status {
  if (days < 0) return 'Expired';
  if (days <= soonThreshold) return 'Soon'; // 0..threshold, both included
  return 'OK';
}

export const STATUS_COLORS: Record<Status, string> = {
  Expired: '#D32F2F', // red
  Soon: '#F57C00', // orange
  OK: '#2E7D32', // green
};
