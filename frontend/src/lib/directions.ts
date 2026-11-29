/**
 * Google Maps directions to a store's real Google listing.
 *
 * We search the store's Google listing name (e.g. "Rimping Supermarket Nim
 * City Branch, Mahidol Rd, Chiang Mai") rather than raw coordinates: given
 * only coordinates, Google snaps to whatever place is nearest, which in a
 * mall can be an office or a different shop.
 */
export function googleDirectionsUrl(store: { googleQuery: string }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(store.googleQuery)}`;
}
