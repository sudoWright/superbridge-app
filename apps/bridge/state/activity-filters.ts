import { createSelectorHooks } from "auto-zustand-selectors-hook";
import { create } from "zustand";

import { ActivityFiltersDtoStatus } from "@/codegen/model";

interface ActivityFiltersState {
  fromChainId: number | null;
  setFromChainId: (x: number | null) => void;

  toChainId: number | null;
  setToChainId: (x: number | null) => void;

  status: ActivityFiltersDtoStatus | null;
  setStatus: (x: ActivityFiltersDtoStatus | null) => void;

  reset: () => void;
}

const ActivityFiltersState = create<ActivityFiltersState>()((set, get) => ({
  fromChainId: null,
  setFromChainId: (fromChainId) => set({ fromChainId }),

  toChainId: null,
  setToChainId: (toChainId) => set({ toChainId }),

  status: null,
  setStatus: (status) => set({ status }),

  reset: () => set({ fromChainId: null, toChainId: null, status: null }),
}));

export const useActivityFiltersState =
  createSelectorHooks(ActivityFiltersState);
