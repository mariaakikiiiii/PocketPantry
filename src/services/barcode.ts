/**
 * Barcode lookup with the Open Food Facts web service (feature 4).
 *
 * The parsing is separated from the network call so the "found / not found"
 * decision can be unit-tested with plain JSON objects, without internet.
 */

export type LookupResult =
  | { kind: 'found'; name: string }
  | { kind: 'notFound' }
  | { kind: 'error' };

export const NOT_FOUND_MESSAGE = 'Product not found';
export const NO_CONNECTION_MESSAGE = 'No connection, try again';
const TIMEOUT_MS = 10000;

export function productUrl(barcode: string): string {
  return `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=product_name`;
}

/** Decides found / not found from the JSON body. status 0 or an empty name -> not found. */
export function parseProductResponse(body: unknown): LookupResult {
  if (typeof body !== 'object' || body === null) return { kind: 'notFound' };
  const data = body as { status?: unknown; product?: { product_name?: unknown } };
  if (data.status === 0 || data.status === '0') return { kind: 'notFound' };
  const name = data.product?.product_name;
  if (typeof name === 'string' && name.trim().length > 0) {
    return { kind: 'found', name: name.trim() };
  }
  return { kind: 'notFound' };
}

/**
 * Calls the API. `fetchFn` is a parameter so tests can pass a fake fetch.
 * Any network problem, timeout or server error becomes { kind: 'error' }.
 */
export async function lookupBarcode(barcode: string, fetchFn: typeof fetch = fetch): Promise<LookupResult> {
  // Without a timeout a dead connection could leave the spinner turning forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetchFn(productUrl(barcode), {
      signal: controller.signal,
      headers: { 'User-Agent': 'PocketPantry/1.0 (student project)' },
    });

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      // Unknown products answer 404 + JSON; a 404 that is not JSON still means "not found".
      return response.status === 404 ? { kind: 'notFound' } : { kind: 'error' };
    }

    // Open Food Facts answers unknown barcodes with HTTP 404 and {"status":0}.
    if (!response.ok && response.status !== 404) return { kind: 'error' };
    return parseProductResponse(body);
  } catch {
    return { kind: 'error' };
  } finally {
    clearTimeout(timer);
  }
}
