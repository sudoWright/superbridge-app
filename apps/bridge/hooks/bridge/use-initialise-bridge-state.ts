import { useEffect } from "react";

import { useBridgeState } from "@/state/bridge";
import { useConfigState } from "@/state/config";

import { useSelectedToken } from "../tokens";

export const useInitialiseBridgeState = () => {
  const open = useBridgeState.useConfirmationModalOpen();
  const reset = useBridgeState.useReset();
  const setRouteId = useConfigState.useSetRouteId();
  const selectedToken = useSelectedToken();

  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open]);

  useEffect(() => {
    setRouteId(null);
  }, [selectedToken?.address]);
};
