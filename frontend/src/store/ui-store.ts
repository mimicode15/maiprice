import { create } from "zustand";

type UiState = {
  selectedStoreId: string | null;
  selectStore: (id: string | null) => void;
  selectedProductId: string | null;
  selectProduct: (id: string | null) => void;
};

export const useUi = create<UiState>((set) => ({
  selectedStoreId: null,
  selectStore: (id) => set({ selectedStoreId: id }),
  selectedProductId: null,
  selectProduct: (id) => set({ selectedProductId: id }),
}));
