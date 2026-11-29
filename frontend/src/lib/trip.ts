/**
 * "Is it worth the trip?" maths. Everything here is deterministic: Gemini
 * writes the quiz wording and explains the result, but never does the sums.
 */
import { DEMO_PIN_PRICES, PRODUCTS, STORES, type Store } from "./demo-data";
import type { Leg } from "./mapbox";
import { basketTotal } from "./pricing";

export type TravelMode = "car" | "motorbike" | "grab_car" | "grab_bike";
export type Amount = "one" | "ten" | "basket";
export type TimeValue = "free" | "some" | "lots";

export type TripAnswers = { mode: TravelMode; amount: Amount; time: TimeValue };

/** Assumptions shown to the user next to the result. */
export const ASSUMPTIONS = {
  carKmPerLitre: 14,
  motorbikeKmPerLitre: 40,
  /** Motorbikes filter through Chiang Mai traffic a bit faster than cars. */
  motorbikeTimeFactor: 0.85,
  // Rough Grab fare estimates per ride (Grab has no public fare API).
  grabCar: { base: 35, perKm: 7, perMinute: 1.5 },
  grabBike: { base: 25, perKm: 6, perMinute: 0 },
  timeValuePerHour: { free: 0, some: 100, lots: 300 } as Record<
    TimeValue,
    number
  >,
};

export const MODE_LABEL: Record<TravelMode, string> = {
  car: "Car",
  motorbike: "Motorbike",
  grab_car: "GrabCar",
  grab_bike: "GrabBike",
};

export const AMOUNT_LABEL: Record<Amount, string> = {
  one: "1 Snickers bar",
  ten: "10 Snickers bars",
  basket: `Full basket (${PRODUCTS.length} items)`,
};

export type StoreCost = {
  store: Store;
  goods: number;
  travel: number;
  timeCost: number;
  total: number;
  /** Round trip. */
  km: number;
  minutes: number;
};

export function goodsCost(store: Store, amount: Amount): number {
  if (amount === "basket")
    return basketTotal(
      store.chain,
      PRODUCTS.map((p) => p.id),
    );
  const bar = DEMO_PIN_PRICES.snickers[store.id]?.price ?? 0;
  return amount === "ten" ? bar * 10 : bar;
}

/** Cost of getting there and back. */
export function travelCost(
  leg: Leg,
  mode: TravelMode,
  fuelPerLitre: number,
): {
  travel: number;
  minutes: number;
} {
  const a = ASSUMPTIONS;
  const km = leg.km * 2;
  switch (mode) {
    case "car":
      return {
        travel: (km / a.carKmPerLitre) * fuelPerLitre,
        minutes: leg.minutes * 2,
      };
    case "motorbike":
      return {
        travel: (km / a.motorbikeKmPerLitre) * fuelPerLitre,
        minutes: leg.minutes * 2 * a.motorbikeTimeFactor,
      };
    case "grab_car": {
      const ride =
        a.grabCar.base +
        leg.km * a.grabCar.perKm +
        leg.minutes * a.grabCar.perMinute;
      return { travel: ride * 2, minutes: leg.minutes * 2 };
    }
    case "grab_bike": {
      const ride = a.grabBike.base + leg.km * a.grabBike.perKm;
      return {
        travel: ride * 2,
        minutes: leg.minutes * 2 * a.motorbikeTimeFactor,
      };
    }
  }
}

export type TripResult = {
  answers: TripAnswers;
  fuelPerLitre: number;
  selected: StoreCost;
  best: StoreCost;
  nearest: StoreCost;
  /** Every reachable store, cheapest total first. */
  ranked: StoreCost[];
};

export function compareTrips(
  selectedId: string,
  legs: (Leg | null)[],
  answers: TripAnswers,
  fuelPerLitre: number,
): TripResult | null {
  const costs: StoreCost[] = [];
  STORES.forEach((store, i) => {
    const leg = legs[i];
    if (!leg) return;
    const goods = goodsCost(store, answers.amount);
    const { travel, minutes } = travelCost(leg, answers.mode, fuelPerLitre);
    const timeCost =
      (minutes / 60) * ASSUMPTIONS.timeValuePerHour[answers.time];
    costs.push({
      store,
      goods,
      travel,
      timeCost,
      total: goods + travel + timeCost,
      km: leg.km * 2,
      minutes,
    });
  });
  const selected = costs.find((c) => c.store.id === selectedId);
  if (!selected) return null;
  const ranked = [...costs].sort((a, b) => a.total - b.total);
  const nearest = [...costs].sort((a, b) => a.km - b.km)[0];
  // Within ฿1 counts as a tie: then the store they picked is the best trip.
  const best = selected.total - ranked[0].total < 1 ? selected : ranked[0];
  return { answers, fuelPerLitre, selected, best, nearest, ranked };
}

/** Whole-baht display used across the quiz. */
export function baht(n: number): string {
  return `฿${Math.round(n).toLocaleString("en-US")}`;
}
