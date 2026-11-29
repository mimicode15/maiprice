/**
 * Google Maps directions to an exact spot. Uses the store's verified
 * coordinates (not its name), so Google can't route to a different branch.
 * Opens directions from the user's current location on phone or desktop.
 */
export function googleDirectionsUrl(lat: number, lng: number): string {
  const destination = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
