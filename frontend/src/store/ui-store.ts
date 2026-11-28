import { create } from "zustand";

type UiState = {
  mapOnly: boolean;
  setMapOnly: (value: boolean) => void;
  selectedStoreId: string | null;
  selectStore: (id: string | null) => void;
};

export const useUi = create<UiState>((set) => ({
  mapOnly: false,
  setMapOnly: (value) => set({ mapOnly: value }),
  selectedStoreId: null,
  selectStore: (id) => set({ selectedStoreId: id }),
}));
