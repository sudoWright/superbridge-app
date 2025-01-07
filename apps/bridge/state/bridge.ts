// src/stores/Bridge-store.ts
import { createSelectorHooks } from "auto-zustand-selectors-hook";
import { Address } from "viem";
import { createStore } from "zustand/vanilla";

export type BridgeState = {
  approveTransactionHash: Address | null;
  approveTransactionHashTimestamp: number;
  approveGasTokenTransactionHash: Address | null;
  bridgeTransactionHash: string | null;
  waitingForBridgeSignature: boolean;
  waitingForApproveSignature: boolean;
  waitingForApproveGasTokenSignature: boolean;
};

export type BridgeActions = {
  setApproveTransactionHash: (hash: Address | null) => void;
  setApproveGasTokenTransactionHash: (hash: Address | null) => void;
  setBridgeTransactionHash: (hash: string | null) => void;
  setWaitingForBridgeSignature: (bool: boolean) => void;
  setWaitingForApproveSignature: (bool: boolean) => void;
  setWaitingForApproveGasTokenSignature: (bool: boolean) => void;
  reset: () => void;
};

export type BridgeStore = BridgeState & BridgeActions;

export const defaultInitState: BridgeState = {
  approveTransactionHash: null,
  approveTransactionHashTimestamp: 0,
  approveGasTokenTransactionHash: null,
  bridgeTransactionHash: null,
  waitingForApproveGasTokenSignature: false,
  waitingForApproveSignature: false,
  waitingForBridgeSignature: false,
};

export const createBridgeStore = (
  initState: BridgeState = defaultInitState
) => {
  return createStore<BridgeStore>()((set) => ({
    ...initState,
    setApproveGasTokenTransactionHash: (approveGasTokenTransactionHash) =>
      set({
        approveGasTokenTransactionHash,
        waitingForApproveGasTokenSignature: false,
      }),
    setApproveTransactionHash: (approveTransactionHash) =>
      set({
        approveTransactionHash,
        waitingForApproveSignature: false,
        approveTransactionHashTimestamp: Date.now(),
      }),
    setBridgeTransactionHash: (bridgeTransactionHash) =>
      set({ bridgeTransactionHash, waitingForBridgeSignature: false }),
    setWaitingForBridgeSignature: (waitingForBridgeSignature) =>
      set({ waitingForBridgeSignature }),
    setWaitingForApproveSignature: (waitingForApproveSignature) =>
      set({ waitingForApproveSignature }),
    setWaitingForApproveGasTokenSignature: (
      waitingForApproveGasTokenSignature
    ) => set({ waitingForApproveGasTokenSignature }),

    reset: () => set(defaultInitState),
  }));
};

export const useBridgeState = createSelectorHooks(
  createBridgeStore(defaultInitState)
);
