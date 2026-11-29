import type { LatLng } from "./geo";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
// Bias place search to Chiang Mai province.
const CHIANG_MAI_BBOX = "98.6,18.4,99.4,19.3";
const CITY_CENTRE = "98.9853,18.7883";

export type Place = LatLng & { label: string; detail: string };

/** Search places in Chiang Mai (Mapbox Geocoding; uses the public map token). */
export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<Place[]> {
  if (!TOKEN || query.trim().length < 2) return [];
  const url =
    `https://api.mapbox.com/search/geocode/v6/forward?q=${encodeURIComponent(query)}` +
    `&country=th&bbox=${CHIANG_MAI_BBOX}&proximity=${CITY_CENTRE}&limit=5&language=en&access_token=${TOKEN}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    features: {
      geometry: { coordinates: [number, number] };
      properties: { name: string; place_formatted?: string };
    }[];
  };
  return data.features.map((f) => ({
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    label: f.properties.name,
    detail: f.properties.place_formatted ?? "",
  }));
}

/** Name of the area at a point, for "Use my location". */
export async function placeName(at: LatLng): Promise<string> {
  if (!TOKEN) return "Your location";
  const url =
    `https://api.mapbox.com/search/geocode/v6/reverse?longitude=${at.lng}&latitude=${at.lat}` +
    `&types=locality,neighborhood,place&limit=1&language=en&access_token=${TOKEN}`;
  try {
    const res = await fetch(url);
    const data = (await res.json()) as {
      features: { properties: { name: string } }[];
    };
    return data.features[0]?.properties.name ?? "Your location";
  } catch {
    return "Your location";
  }
}

export type Leg = { km: number; minutes: number };

/**
 * Driving distance and time from one point to many (Mapbox Matrix API,
 * max 24 destinations). Returns null for any destination with no route.
 */
export async function drivingLegs(
  from: LatLng,
  to: LatLng[],
): Promise<(Leg | null)[]> {
  if (!TOKEN) throw new Error("Map token missing");
  const coords = [from, ...to].map((p) => `${p.lng},${p.lat}`).join(";");
  const url =
    `https://api.mapbox.com/directions-matrix/v1/mapbox/driving/${coords}` +
    `?sources=0&annotations=distance,duration&access_token=${TOKEN}`;
  const res = await fetch(url);
  const data = (await res.json()) as {
    code: string;
    distances?: (number | null)[][];
    durations?: (number | null)[][];
  };
  if (data.code !== "Ok" || !data.distances || !data.durations) {
    throw new Error("Couldn't get travel times");
  }
  return to.map((_, i) => {
    const m = data.distances![0][i + 1];
    const s = data.durations![0][i + 1];
    return m == null || s == null ? null : { km: m / 1000, minutes: s / 60 };
  });
}
