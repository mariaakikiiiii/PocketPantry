import { lookupBarcode, parseProductResponse, productUrl } from '../src/services/barcode';
import { parseStoredItems } from '../src/storage/pantryStorage';

describe('barcode response parsing', () => {
  test('status 1 with a name -> found', () => {
    expect(parseProductResponse({ status: 1, product: { product_name: 'Nutella' } })).toEqual({
      kind: 'found',
      name: 'Nutella',
    });
  });
  test('status 0 -> not found', () => {
    expect(parseProductResponse({ status: 0, status_verbose: 'product not found' })).toEqual({ kind: 'notFound' });
  });
  test('missing or empty product_name -> not found', () => {
    expect(parseProductResponse({ status: 1, product: {} })).toEqual({ kind: 'notFound' });
    expect(parseProductResponse({ status: 1, product: { product_name: '  ' } })).toEqual({ kind: 'notFound' });
  });
  test('url asks only for product_name', () => {
    expect(productUrl('3017624010701')).toBe(
      'https://world.openfoodfacts.org/api/v2/product/3017624010701.json?fields=product_name',
    );
  });
});

/** Minimal fake of the fetch Response object. */
function fakeResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new Error('not json');
      return body;
    },
  } as unknown as Response;
}

describe('lookupBarcode with a fake fetch', () => {
  test('found', async () => {
    const fetchFn = jest.fn(async () => fakeResponse(200, { status: 1, product: { product_name: 'Nutella' } }));
    await expect(lookupBarcode('3017624010701', fetchFn as unknown as typeof fetch)).resolves.toEqual({
      kind: 'found',
      name: 'Nutella',
    });
  });

  test('HTTP 404 with status 0 -> not found', async () => {
    const fetchFn = jest.fn(async () => fakeResponse(404, { status: 0 }));
    await expect(lookupBarcode('000', fetchFn as unknown as typeof fetch)).resolves.toEqual({ kind: 'notFound' });
  });

  test('network failure -> error (shown as "No connection, try again")', async () => {
    const fetchFn = jest.fn(async () => {
      throw new TypeError('Network request failed');
    });
    await expect(lookupBarcode('123', fetchFn as unknown as typeof fetch)).resolves.toEqual({ kind: 'error' });
  });

  test('server error 500 -> error', async () => {
    const fetchFn = jest.fn(async () => fakeResponse(500, undefined));
    await expect(lookupBarcode('123', fetchFn as unknown as typeof fetch)).resolves.toEqual({ kind: 'error' });
  });
});

describe('stored data parsing', () => {
  test('reads saved items and ignores broken data', () => {
    const good = { id: '1', name: 'Milk', expiry: '2026-12-05', createdAt: '' };
    expect(parseStoredItems(JSON.stringify([good, { id: 2 }, null]))).toEqual([good]);
    expect(parseStoredItems(null)).toEqual([]);
    expect(parseStoredItems('not json')).toEqual([]);
  });
});
