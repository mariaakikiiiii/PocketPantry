/**
 * Turns a student ID into the three personal rules from section 2 of the exam.
 * Kept as a pure function so it can be unit-tested with the example ID.
 */

export type SortOrder = 'expiry' | 'name';
export type ExtraFieldKind = 'price' | 'storage' | 'quantity';

export interface Rules {
  /** Rule A: an item is "Soon" when 0 <= daysLeft <= soonThreshold. */
  soonThreshold: number;
  /** Rule B: how the list is sorted. */
  sortOrder: SortOrder;
  /** Rule C: which extra field every item has. */
  extraField: ExtraFieldKind;
}

/** Last digit 0..9 -> threshold. 0/5 -> 2, 1/6 -> 3, 2/7 -> 4, 3/8 -> 5, 4/9 -> 6. */
const THRESHOLDS = [2, 3, 4, 5, 6];

/** Remainder of (sum of digits) / 3 -> extra field. */
const EXTRA_FIELDS: ExtraFieldKind[] = ['price', 'storage', 'quantity'];

export function deriveRules(studentId: string): Rules {
  // Ignore anything that is not a digit (spaces, dashes) so "2023-12345" also works.
  const digits = studentId.replace(/\D/g, '').split('').map(Number);
  if (digits.length < 2) {
    throw new Error('Student ID must contain at least two digits');
  }

  const last = digits[digits.length - 1];
  const secondToLast = digits[digits.length - 2];
  const sum = digits.reduce((total, d) => total + d, 0);

  return {
    // Digits 0-4 and 5-9 share the same thresholds, so "mod 5" picks the column.
    soonThreshold: THRESHOLDS[last % 5],
    sortOrder: secondToLast % 2 === 0 ? 'expiry' : 'name',
    extraField: EXTRA_FIELDS[sum % 3],
  };
}
