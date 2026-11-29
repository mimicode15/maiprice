import { create } from "zustand";
import type { LatLng } from "@/lib/geo";

export type UserLocation = LatLng & { label: string };

const KEY = "maiprice:location";

type LocationState = {
  /** False until we've read localStorage (avoids flashing the onboarding). */
  ready: boolean;
  location: UserLocation | null;
  /** The "where are you?" overlay is open. */
  asking: boolean;
  load: () => void;
  setLocation: (loc: UserLocation) => void;
  ask: () => void;
  dismiss: () => void;
};

export const useLocation = create<LocationState>((set) => ({
  ready: false,
  location: null,
  asking: false,
  load: () => {
    let location: UserLocation | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) location = JSON.parse(raw) as UserLocation;
    } catch {
      /* ignore bad storage */
    }
    set({ ready: true, location, asking: !location });
  },
  setLocation: (location) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(location));
    } catch {
      /* private mode: keep it for this visit only */
    }
    set({ location, asking: false });
  },
  ask: () => set({ asking: true }),
  dismiss: () => set({ asking: false }),
}));
