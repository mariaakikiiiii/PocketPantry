/** Shared data types for the whole app. */

export const STORAGE_LOCATIONS = ['Fridge', 'Freezer', 'Pantry'] as const;
export type StorageLocation = (typeof STORAGE_LOCATIONS)[number];

export const UNITS = ['pcs', 'kg', 'L'] as const;
export type Unit = (typeof UNITS)[number];

export interface PantryItem {
  id: string;
  name: string;
  /**
   * Expiry as a plain calendar date "YYYY-MM-DD".
   * A date string (not a timestamp) avoids time-zone bugs: the expiry is a day,
   * not a moment, so "today" must never shift because of the clock time.
   */
  expiry: string;
  barcode?: string;
  // Rule C extra field. Only the one chosen by RULES.extraField is filled in.
  price?: number;
  location?: StorageLocation;
  quantity?: number;
  unit?: Unit;
  createdAt: string;
}

/** Everything the user types in the form, kept as raw text until validated. */
export interface ItemDraft {
  name: string;
  expiry: string | null;
  barcode: string;
  priceText: string;
  location: StorageLocation | null;
  quantityText: string;
  unit: Unit | null;
}
