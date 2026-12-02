import { formatExtraField, formatPrice, formatQuantity, parsePrice, parseQuantity } from '../src/logic/extraField';
import { draftToFields, isValid, itemToDraft, validateDraft } from '../src/logic/validation';
import { ItemDraft } from '../src/types';

const today = new Date(2026, 11, 2);

const valid: ItemDraft = {
  name: 'Milk',
  expiry: '2026-12-05',
  barcode: '',
  priceText: '3.5',
  location: 'Fridge',
  quantityText: '2',
  unit: 'kg',
};

describe('extra field: price', () => {
  test('accepts numbers >= 0 and shows two decimals + currency', () => {
    expect(parsePrice('3.5')).toBe(3.5);
    expect(parsePrice('0')).toBe(0);
    expect(parsePrice('2,75')).toBe(2.75);
    expect(formatPrice(3.5)).toBe('3.50 USD');
    expect(formatPrice(0)).toBe('0.00 USD');
  });
  test.each(['', '-1', 'abc', '1e3', '1.2.3', ' . '])('rejects "%s"', (text) => {
    expect(parsePrice(text)).toBeNull();
  });
});

describe('extra field: quantity and unit', () => {
  test('accepts whole numbers > 0 and shows e.g. "2 kg"', () => {
    expect(parseQuantity('2')).toBe(2);
    expect(formatQuantity(2, 'kg')).toBe('2 kg');
    expect(formatQuantity(1, 'L')).toBe('1 L');
  });
  test.each(['0', '-2', '1.5', 'two', ''])('rejects "%s"', (text) => {
    expect(parseQuantity(text)).toBeNull();
  });
});

test('extra field display for each kind', () => {
  const base = { id: '1', name: 'X', expiry: '2026-12-05', createdAt: '' };
  expect(formatExtraField({ ...base, price: 3.5 }, 'price')).toBe('3.50 USD');
  expect(formatExtraField({ ...base, location: 'Freezer' }, 'storage')).toBe('Freezer');
  expect(formatExtraField({ ...base, quantity: 2, unit: 'kg' }, 'quantity')).toBe('2 kg');
});

describe('form validation', () => {
  test('a valid draft has no errors for every kind', () => {
    for (const kind of ['price', 'storage', 'quantity'] as const) {
      expect(isValid(validateDraft(valid, kind, true, today))).toBe(true);
    }
  });

  test('name is required and at most 40 characters', () => {
    expect(validateDraft({ ...valid, name: '   ' }, 'storage', true, today).name).toBe('Name is required');
    expect(validateDraft({ ...valid, name: 'a'.repeat(40) }, 'storage', true, today).name).toBeUndefined();
    expect(validateDraft({ ...valid, name: 'a'.repeat(41) }, 'storage', true, today).name).toMatch(/at most 40/);
  });

  test('expiry is required and cannot be in the past when adding (today is allowed)', () => {
    expect(validateDraft({ ...valid, expiry: null }, 'storage', true, today).expiry).toBeDefined();
    expect(validateDraft({ ...valid, expiry: '2026-12-01' }, 'storage', true, today).expiry).toMatch(/past/);
    expect(validateDraft({ ...valid, expiry: '2026-12-02' }, 'storage', true, today).expiry).toBeUndefined();
  });

  test('editing an item that has already expired is allowed', () => {
    expect(validateDraft({ ...valid, expiry: '2026-12-01' }, 'storage', false, today).expiry).toBeUndefined();
  });

  test('each extra field kind reports its own error', () => {
    expect(validateDraft({ ...valid, priceText: '-1' }, 'price', true, today).price).toBeDefined();
    expect(validateDraft({ ...valid, location: null }, 'storage', true, today).location).toBeDefined();
    const q = validateDraft({ ...valid, quantityText: '0', unit: null }, 'quantity', true, today);
    expect(q.quantity).toBeDefined();
    expect(q.unit).toBeDefined();
  });

  test('draft -> item fields keeps only the active extra field and trims text', () => {
    const fields = draftToFields({ ...valid, name: '  Milk ', barcode: ' ' }, 'price');
    expect(fields).toMatchObject({ name: 'Milk', price: 3.5, barcode: undefined, location: undefined, quantity: undefined });
  });

  test('item -> draft pre-fills the edit form', () => {
    const draft = itemToDraft({ id: '1', name: 'Milk', expiry: '2026-12-05', price: 3.5, createdAt: '' });
    expect(draft).toMatchObject({ name: 'Milk', expiry: '2026-12-05', priceText: '3.50' });
  });
});
