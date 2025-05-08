import { createSelectorHooks } from "auto-zustand-selectors-hook";
import { createStore } from "zustand/vanilla";

import { Confirmation } from "@/types/transaction";

export type BridgeState = {
  approveConfirmation: Confirmation | null;
  approveGasTokenConfirmation: Confirmation | null;
  waitingForBridgeSignature: boolean;
  waitingForApproveSignature: boolean;
  waitingForApproveGasTokenSignature: boolean;
  bridgeSubmitted: boolean;

  confirmationModalOpen: boolean;
  confirmationModalExtraTabs: ConfirmationModalExtraTabs[];
};

export type ConfirmationModalExtraTabs =
  | "no-destination-gas"
  | "new-recipient"
  | "extra-transactions"
  | "expensive-gas";

export type BridgeActions = {
  setApproveConfirmation: (c: Confirmation | null) => void;
  setApproveGasTokenConfirmation: (c: Confirmation | null) => void;
  setWaitingForBridgeSignature: (bool: boolean) => void;
  setWaitingForApproveSignature: (bool: boolean) => void;
  setWaitingForApproveGasTokenSignature: (bool: boolean) => void;
  setBridgeSubmitted: (b: boolean) => void;
  reset: () => void;

  openConfirmationModal: () => void;
  addConfirmationModalTab: (n: ConfirmationModalExtraTabs) => void;
};

export type BridgeStore = BridgeState & BridgeActions;

export const defaultInitState: BridgeState = {
  approveConfirmation: null,
  approveGasTokenConfirmation: null,
  bridgeSubmitted: false,
  waitingForApproveGasTokenSignature: false,
  waitingForApproveSignature: false,
  waitingForBridgeSignature: false,

  confirmationModalOpen: false,
  confirmationModalExtraTabs: [],
};

export const createBridgeStore = (
  initState: BridgeState = defaultInitState
) => {
  return createStore<BridgeStore>()((set, get) => ({
    ...initState,
    setApproveConfirmation: (approveConfirmation) =>
      set({
        approveConfirmation,
        waitingForApproveGasTokenSignature: false,
      }),
    setApproveGasTokenConfirmation: (approveGasTokenConfirmation) =>
      set({
        approveGasTokenConfirmation,
        waitingForApproveGasTokenSignature: false,
      }),
    setBridgeSubmitted: (bridgeSubmitted) =>
      set({ bridgeSubmitted, waitingForBridgeSignature: false }),
    setWaitingForBridgeSignature: (waitingForBridgeSignature) =>
      set({ waitingForBridgeSignature }),
    setWaitingForApproveSignature: (waitingForApproveSignature) =>
      set({ waitingForApproveSignature }),
    setWaitingForApproveGasTokenSignature: (
      waitingForApproveGasTokenSignature
    ) => set({ waitingForApproveGasTokenSignature }),

    reset: () => set(defaultInitState),

    openConfirmationModal: () => set({ confirmationModalOpen: true }),
    addConfirmationModalTab: (t) => {
      const tabs = get().confirmationModalExtraTabs;
      if (tabs.includes(t)) return;
      set({ confirmationModalExtraTabs: [...tabs, t] });
    },
  }));
};

export const useBridgeState = createSelectorHooks(
  createBridgeStore(defaultInitState)
);
