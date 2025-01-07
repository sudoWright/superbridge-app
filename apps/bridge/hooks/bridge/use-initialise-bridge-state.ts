import { useEffect } from "react";

import { useBridgeState } from "@/state/bridge";
import { useConfigState } from "@/state/config";

export const useInitialiseBridgeState = () => {
  const open = useConfigState.useDisplayConfirmationModal();
  const reset = useBridgeState.useReset();

  useEffect(() => {
    reset();
  }, [open]);
};
