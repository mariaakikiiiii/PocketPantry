/** Sort rule (Rule B). Returns a new array; never mutates the input. */
import { PantryItem } from '../types';
import { SortOrder } from './rules';
import { daysLeft } from './dates';

/**
 * Case-insensitive A-Z comparison. Written by hand instead of localeCompare so
 * it gives exactly the same order in Jest (Node) and on the phone (Hermes).
 */
export function compareNames(a: string, b: string): number {
  const x = a.trim().toLowerCase();
  const y = b.trim().toLowerCase();
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

export function sortItems(items: PantryItem[], order: SortOrder, today: Date = new Date()): PantryItem[] {
  // Work out daysLeft once per item instead of on every comparison.
  const withDays = items.map((item) => ({ item, days: daysLeft(item.expiry, today) }));

  withDays.sort((a, b) => {
    if (order === 'expiry') {
      // Fewest days left first; same days left -> A-Z by name.
      return a.days - b.days || compareNames(a.item.name, b.item.name);
    }
    // By name A-Z; same name -> fewest days left first.
    return compareNames(a.item.name, b.item.name) || a.days - b.days;
  });

  return withDays.map((entry) => entry.item);
}
