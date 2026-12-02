/**
 * Local persistence (feature 6) with AsyncStorage: the whole list is saved as one
 * JSON string. For a personal pantry (tens of items) this is simpler than SQLite
 * and survives closing and reopening the app.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PantryItem } from '../types';

const STORAGE_KEY = 'pocketpantry.items.v1';

/** Keeps only entries that have the fields the app needs, so bad data cannot crash it. */
export function parseStoredItems(json: string | null): PantryItem[] {
  if (!json) return [];
  try {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (x): x is PantryItem =>
        typeof x === 'object' &&
        x !== null &&
        typeof x.id === 'string' &&
        typeof x.name === 'string' &&
        typeof x.expiry === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(x.expiry),
    );
  } catch {
    return [];
  }
}

export async function loadItems(): Promise<PantryItem[]> {
  return parseStoredItems(await AsyncStorage.getItem(STORAGE_KEY));
}

export async function saveItems(items: PantryItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
