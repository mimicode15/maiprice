/**
 * "Is it worth the trip?" maths. Everything here is deterministic: the AI
 * writes the quiz wording and explains the result, but never does the sums.
 * Inputs from the AI side: the fuel price (AI lookup) and the quiz answers.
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
  /** Wear, tyres, servicing and insurance per km, on top of fuel. */
  runningCostPerKm: { car: 3, motorbike: 1 },
  /** Finding a spot and walking in, per visit. */
  parkingMinutes: { car: 10, motorbike: 2 },
  /** Motorbikes filter through Chiang Mai traffic a bit faster than cars. */
  motorbikeTimeFactor: 0.85,
  /** In a Grab you're a passenger (phone, emails), so ride time counts half. */
  grabTimeFactor: 0.5,
  // Rough Grab fare estimates per ride (Grab has no public fare API).
  grabCar: { base: 35, perKm: 7, perMinute: 1.5 },
  grabBike: { base: 25, perKm: 6, perMinute: 0 },
  timeValuePerHour: { free: 0, some: 150, lots: 500 } as Record<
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
  leg: Leg;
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

/** Money and time for a round trip by one mode. */
export function tripCost(
  leg: Leg,
  mode: TravelMode,
  fuelPerLitre: number,
  time: TimeValue,
): { travel: number; minutes: number; timeCost: number } {
  const a = ASSUMPTIONS;
  const km = leg.km * 2;
  const perHour = a.timeValuePerHour[time];
  switch (mode) {
    case "car": {
      const minutes = leg.minutes * 2 + a.parkingMinutes.car;
      return {
        travel:
          (km / a.carKmPerLitre) * fuelPerLitre + km * a.runningCostPerKm.car,
        minutes,
        timeCost: (minutes / 60) * perHour,
      };
    }
    case "motorbike": {
      const minutes =
        leg.minutes * 2 * a.motorbikeTimeFactor + a.parkingMinutes.motorbike;
      return {
        travel:
          (km / a.motorbikeKmPerLitre) * fuelPerLitre +
          km * a.runningCostPerKm.motorbike,
        minutes,
        timeCost: (minutes / 60) * perHour,
      };
    }
    case "grab_car": {
      const ride =
        a.grabCar.base +
        leg.km * a.grabCar.perKm +
        leg.minutes * a.grabCar.perMinute;
      const minutes = leg.minutes * 2;
      return {
        travel: ride * 2,
        minutes,
        timeCost: (minutes / 60) * perHour * a.grabTimeFactor,
      };
    }
    case "grab_bike": {
      const ride = a.grabBike.base + leg.km * a.grabBike.perKm;
      const minutes = leg.minutes * 2 * a.motorbikeTimeFactor;
      return {
        travel: ride * 2,
        minutes,
        timeCost: (minutes / 60) * perHour * a.grabTimeFactor,
      };
    }
  }
}

/** Drive/ride yourself, or take a Grab? Compared like for like. */
export type ModeVerdict = {
  choice: "drive" | "ride" | "grab";
  own: { mode: TravelMode; cost: number };
  grab: { mode: TravelMode; cost: number };
  /** How much cheaper the winner is, in baht (travel + time). */
  saving: number;
};

const COUNTERPART: Record<TravelMode, { own: TravelMode; grab: TravelMode }> = {
  car: { own: "car", grab: "grab_car" },
  grab_car: { own: "car", grab: "grab_car" },
  motorbike: { own: "motorbike", grab: "grab_bike" },
  grab_bike: { own: "motorbike", grab: "grab_bike" },
};

export function modeVerdict(
  cost: StoreCost,
  answers: TripAnswers,
  fuelPerLitre: number,
): ModeVerdict {
  const pair = COUNTERPART[answers.mode];
  const own = tripCost(cost.leg, pair.own, fuelPerLitre, answers.time);
  const grab = tripCost(cost.leg, pair.grab, fuelPerLitre, answers.time);
  const ownCost = own.travel + own.timeCost;
  const grabCost = grab.travel + grab.timeCost;
  // Within ฿1 is a tie: stick with your own vehicle.
  const grabWins = grabCost < ownCost - 1;
  return {
    choice: grabWins ? "grab" : pair.own === "car" ? "drive" : "ride",
    own: { mode: pair.own, cost: ownCost },
    grab: { mode: pair.grab, cost: grabCost },
    saving: Math.abs(ownCost - grabCost),
  };
}

export const CHOICE_LABEL: Record<ModeVerdict["choice"], string> = {
  drive: "Drive",
  ride: "Ride your motorbike",
  grab: "Grab it",
};

export type TripResult = {
  answers: TripAnswers;
  fuelPerLitre: number;
  selected: StoreCost;
  best: StoreCost;
  nearest: StoreCost;
  /** Drive/ride vs Grab, for the recommended store. */
  mode: ModeVerdict;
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
    const { travel, minutes, timeCost } = tripCost(
      leg,
      answers.mode,
      fuelPerLitre,
      answers.time,
    );
    costs.push({
      store,
      leg,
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
  return {
    answers,
    fuelPerLitre,
    selected,
    best,
    nearest,
    mode: modeVerdict(best, answers, fuelPerLitre),
    ranked,
  };
}

/** Whole-baht display used across the quiz. */
export function baht(n: number): string {
  return `฿${Math.round(n).toLocaleString("en-US")}`;
}
