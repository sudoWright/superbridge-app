import { createSelectorHooks } from "auto-zustand-selectors-hook";
import { create } from "zustand";

interface ModalsState {
  modals: {
    [x in ModalName]?: boolean;
  };
  addModal: (x: ModalName) => void;
  removeModal: (x: ModalName) => void;

  activeIds: { [x in ModalName]?: string | undefined };
  setActiveId: (name: ModalName, x: string) => void;
}

const modalNames = [
  "FeeBreakdown",
  "RecipientAddress",
  "WithdrawSettings",
  "RouteSelector",
  "NetworkSelector",
  "TransactionDetails",
  "Settings",
  "WithdrawalReadyToFinalize",
  "TokenSelector",
  "Legal",
  "GasInfo",
  "CustomTokenImport",
  "CustomTokenListImport",
  "BlockProving",
  "BlockProving2",
  "BlockProveFinalisePaused",
  "FaultProof",
  "CustomWarpRoutes",
  "FiatOnrampTokenSelector",
  "AddNetwork",
  "ActivityFilter",
] as const;
export type ModalName = (typeof modalNames)[number];

export const ModalsState = create<ModalsState>()((set, get) => ({
  modals: {},
  addModal: (name) =>
    set({
      modals: {
        ...get().modals,
        [name]: true,
      },
    }),
  removeModal: (name) => {
    set({
      modals: {
        ...get().modals,
        [name]: false,
      },
    });
    set({
      activeIds: {
        ...get().activeIds,
        [name]: undefined,
      },
    });
  },
  activeIds: {},
  setActiveId: (name, activeId) =>
    set({
      activeIds: {
        ...get().activeIds,
        [name]: activeId,
      },
    }),
}));

export const useModalsState = createSelectorHooks(ModalsState);
