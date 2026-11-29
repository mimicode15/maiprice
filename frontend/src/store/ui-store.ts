import { create } from "zustand";

type UiState = {
  selectedStoreId: string | null;
  selectStore: (id: string | null) => void;
  selectedProductId: string | null;
  selectProduct: (id: string | null) => void;
  /** Bumped by "Reset map"; the map watches it and returns to its starting view. */
  resetCount: number;
  resetMap: () => void;
};

export const useUi = create<UiState>((set) => ({
  selectedStoreId: null,
  selectStore: (id) => set({ selectedStoreId: id }),
  selectedProductId: null,
  selectProduct: (id) => set({ selectedProductId: id }),
  resetCount: 0,
  resetMap: () =>
    set((s) => ({
      selectedStoreId: null,
      selectedProductId: null,
      resetCount: s.resetCount + 1,
    })),
}));
