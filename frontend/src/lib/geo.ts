export type LatLng = { lat: number; lng: number };

/** Straight-line distance in km. */
export function kmBetween(a: LatLng, b: LatLng): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearest<T extends LatLng>(
  from: LatLng,
  items: T[],
  n: number,
): T[] {
  return [...items]
    .sort((a, b) => kmBetween(from, a) - kmBetween(from, b))
    .slice(0, n);
}

export function formatKm(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}
