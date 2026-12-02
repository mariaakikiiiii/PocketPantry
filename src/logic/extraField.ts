/** Rule C: parsing, validation and display of the extra field. */
import { PantryItem, StorageLocation, STORAGE_LOCATIONS, Unit, UNITS } from '../types';
import { ExtraFieldKind } from './rules';

export const CURRENCY = 'USD';

export const EXTRA_FIELD_LABELS: Record<ExtraFieldKind, string> = {
  price: 'Price',
  storage: 'Storage location',
  quantity: 'Quantity',
};

/** "3.5" -> 3.5. Returns null for anything that is not a plain number >= 0. */
export function parsePrice(text: string): number | null {
  const cleaned = text.trim().replace(',', '.'); // accept a comma keyboard too
  // Only digits with an optional decimal part: rejects "", "-1", "1e3", "abc", "1.2.3".
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/** "2" -> 2. Returns null unless it is a whole number > 0. */
export function parseQuantity(text: string): number | null {
  const cleaned = text.trim();
  if (!/^\d+$/.test(cleaned)) return null; // rejects "1.5", "-2", "abc"
  const value = Number(cleaned);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function formatPrice(price: number): string {
  return `${price.toFixed(2)} ${CURRENCY}`;
}

export function formatQuantity(quantity: number, unit: Unit): string {
  return `${quantity} ${unit}`;
}

export function isStorageLocation(value: unknown): value is StorageLocation {
  return STORAGE_LOCATIONS.includes(value as StorageLocation);
}

export function isUnit(value: unknown): value is Unit {
  return UNITS.includes(value as Unit);
}

/** Text shown in the list row and on the detail screen, e.g. "3.50 USD", "Fridge", "2 kg". */
export function formatExtraField(item: PantryItem, kind: ExtraFieldKind): string {
  switch (kind) {
    case 'price':
      return item.price !== undefined ? formatPrice(item.price) : '-';
    case 'storage':
      return item.location ?? '-';
    case 'quantity':
      return item.quantity !== undefined && item.unit ? formatQuantity(item.quantity, item.unit) : '-';
  }
}
