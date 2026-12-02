/** Form validation (feature 3). Pure, so the rules are tested without any UI. */
import { ItemDraft, PantryItem } from '../types';
import { ExtraFieldKind } from './rules';
import { daysLeft } from './dates';
import { parsePrice, parseQuantity } from './extraField';

export const NAME_MAX_LENGTH = 40;

/** One message per invalid field; a missing key means that field is fine. */
export interface FormErrors {
  name?: string;
  expiry?: string;
  price?: string;
  location?: string;
  quantity?: string;
  unit?: string;
}

export function validateDraft(
  draft: ItemDraft,
  kind: ExtraFieldKind,
  isAdding: boolean,
  today: Date = new Date(),
): FormErrors {
  const errors: FormErrors = {};

  const name = draft.name.trim();
  if (name.length === 0) {
    errors.name = 'Name is required';
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Name must be at most ${NAME_MAX_LENGTH} characters (now ${name.length})`;
  }

  if (!draft.expiry) {
    errors.expiry = 'Choose an expiry date';
  } else if (isAdding && daysLeft(draft.expiry, today) < 0) {
    // Only when adding: an item that is already in the pantry may expire and still be edited.
    errors.expiry = 'Expiry date cannot be in the past';
  }

  if (kind === 'price' && parsePrice(draft.priceText) === null) {
    errors.price = 'Enter a price of 0 or more, e.g. 3.50';
  }
  if (kind === 'storage' && !draft.location) {
    errors.location = 'Choose Fridge, Freezer or Pantry';
  }
  if (kind === 'quantity') {
    if (parseQuantity(draft.quantityText) === null) {
      errors.quantity = 'Enter a whole number greater than 0';
    }
    if (!draft.unit) {
      errors.unit = 'Choose a unit: pcs, kg or L';
    }
  }

  return errors;
}

export function isValid(errors: FormErrors): boolean {
  return Object.keys(errors).length === 0;
}

/** Turns a VALID draft into the fields of a PantryItem. Call validateDraft first. */
export function draftToFields(draft: ItemDraft, kind: ExtraFieldKind): Omit<PantryItem, 'id' | 'createdAt'> {
  const barcode = draft.barcode.trim();
  return {
    name: draft.name.trim(),
    expiry: draft.expiry as string,
    barcode: barcode.length > 0 ? barcode : undefined,
    price: kind === 'price' ? (parsePrice(draft.priceText) as number) : undefined,
    location: kind === 'storage' ? draft.location ?? undefined : undefined,
    quantity: kind === 'quantity' ? (parseQuantity(draft.quantityText) as number) : undefined,
    unit: kind === 'quantity' ? draft.unit ?? undefined : undefined,
  };
}

/** Empty draft for "add", or a pre-filled one for "edit". */
export function itemToDraft(item?: PantryItem): ItemDraft {
  return {
    name: item?.name ?? '',
    expiry: item?.expiry ?? null,
    barcode: item?.barcode ?? '',
    priceText: item?.price !== undefined ? item.price.toFixed(2) : '',
    location: item?.location ?? null,
    quantityText: item?.quantity !== undefined ? String(item.quantity) : '',
    unit: item?.unit ?? null,
  };
}
