import { useBridgeState } from "@/state/bridge";

export const useCancelBridge = () => {
  const reset = useBridgeState.useReset();

  return reset;
};
