import { create } from "zustand";

type BasketState = {
  items: string[];
  toggle: (id: string) => void;
  clear: () => void;
};

export const useBasket = create<BasketState>((set) => ({
  items: ["nescafe", "coke", "downy"],
  toggle: (id) =>
    set((s) => ({
      items: s.items.includes(id)
        ? s.items.filter((x) => x !== id)
        : [...s.items, id],
    })),
  clear: () => set({ items: [] }),
}));
